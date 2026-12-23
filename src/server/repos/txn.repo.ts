import { auth } from "@clerk/tanstack-react-start/server";
import {
	and,
	asc,
	count,
	DrizzleQueryError,
	desc,
	eq,
	exists,
	getTableColumns,
	gte,
	isNull,
	like,
	lt,
	lte,
	not,
	or,
	type SQL,
	sql,
	sum,
} from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import type z4 from "zod/v4";
import {
	type DBBooking,
	type DBDonation,
	type DBDonationItem,
	type DBTxn,
	donationItemBookings,
	donationItems,
	donations,
	flats,
	residents,
	transactions,
	users,
} from "#/db/schema";
import type {
	ItemFilterSchema,
	TxnFilterSchema,
} from "#/integrations/zod/txn.schema";
import { COMMITTEE, DONATION_TYPE, PAGE_SIZE, TXN_TYPE } from "#/lib/constants";
import type { DbConnection } from "#/types/common";
import type {
	BookingWithItem,
	FullTransaction,
	ItemPage,
	TxnPage,
} from "#/types/txns";
import { ConfigRepo } from "./config.repo";

export class TxnRepo {
	toUserTxns = alias(transactions, "to_user_txns");

	buildLedgerCte(tx: DbConnection, asOfDate?: Date) {
		const txns = tx
			.select({
				userId: users.id,
				name: users.name,
				flat: users.flatId,
				committee: transactions.committee,
				txnType: transactions.txnType,
				year: transactions.year,
				donationType: donations.type,
				building: flats.building,
				totalBalance: sql<number>`coalesce(sum(transactions.amount),0)`.as(
					"total_balance",
				),
			})
			.from(transactions)
			.innerJoin(users, eq(users.id, transactions.userId))
			.leftJoin(donations, eq(donations.txnId, transactions.id))
			.leftJoin(residents, eq(donations.residentId, residents.id))
			.leftJoin(flats, eq(residents.flatId, flats.id))
			.where(
				and(
					eq(transactions.isSelfFunded, false),
					asOfDate ? lte(transactions.date, asOfDate) : undefined,
				),
			)
			.groupBy(
				users.id,
				users.name,
				users.flatId,
				transactions.committee,
				transactions.txnType,
				transactions.year,
				donations.type,
				flats.building,
			);

		return tx.$with("ledger").as(txns);
	}

	buildBaseDonations(tx: DbConnection, data: z4.infer<typeof TxnFilterSchema>) {
		// 1. CTE: Aggregate 1-to-many bookings + their 1-to-1 item details per donation
		return tx.$with("bookings_by_donation").as(
			tx
				.select({
					donationId: donationItemBookings.donationId,
					bookings: sql<BookingWithItem[]>`
        coalesce(
          json_group_array(
            json_object(
              'id', ${donationItemBookings.id},
              'quantity', ${donationItemBookings.quantity},
              'amountPaise', ${donationItemBookings.amountPaise},
              'item', json_object(
                'id', ${donationItems.id},
                'name', ${donationItems.name},
                'quantity', ${donationItems.quantity},
                'pricePaise', ${donationItems.pricePaise},
                'amountPaise', ${donationItems.amountPaise},
                'bookedQty', ${donationItems.bookedQty},
                'bookedAmtPaise', ${donationItems.bookedAmtPaise}
              )
            )
          ),
          '[]'
        )
      `
						.mapWith((val) => JSON.parse(val) as BookingWithItem[])
						.as("bookings"),
				})
				.from(donationItemBookings)
				.innerJoin(
					donationItems,
					eq(donationItemBookings.itemId, donationItems.id),
				)
				.where(
					and(
						eq(donationItems.committee, data.committee),
						data.committee === COMMITTEE.CULTURAL
							? eq(donationItems.year, data.year)
							: undefined,
					),
				)
				.groupBy(donationItemBookings.donationId),
		);
	}

	buildTransferLinks(tx: DbConnection, data: z4.infer<typeof TxnFilterSchema>) {
		// 1. CTE: Sender + Receiver Link
		return tx.$with("transfer_links").as(
			tx
				.select({ linkId: transactions.id, toUserId: this.toUserTxns.userId })
				.from(transactions)
				.innerJoin(
					this.toUserTxns,
					eq(transactions.transferKey, this.toUserTxns.transferKey),
				)
				.where(
					and(
						eq(transactions.committee, data.committee),
						eq(transactions.year, data.year),
						eq(transactions.txnType, TXN_TYPE.TRANSFER),
						lt(transactions.amountPaise, 0),
						not(eq(transactions.userId, this.toUserTxns.userId)),
					),
				),
		);
	}

	async committeeTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		const ledger = this.buildLedgerCte(tx);
		return await tx
			.with(ledger)
			.select({
				committee: ledger.committee,
				txnType: ledger.txnType,
				year: ledger.year,
				donationType: ledger.donationType,
				totalBalance: sum(ledger.totalBalance).mapWith(Number),
			})
			.from(ledger)
			.where(and(eq(ledger.committee, data.committee)))
			.groupBy(
				ledger.committee,
				ledger.txnType,
				ledger.year,
				ledger.donationType,
			)
			.having((s) => not(eq(s.totalBalance, 0)));
	}

	async memberTotals(
		tx: DbConnection,
		data: Pick<DBTxn, "committee"> & { asOfDate?: Date },
	) {
		const ledger = this.buildLedgerCte(tx, data.asOfDate);
		return await tx
			.with(ledger)
			.select({
				userId: ledger.userId,
				name: ledger.name,
				flat: ledger.flat,
				committee: ledger.committee,
				txnType: ledger.txnType,
				year: ledger.year,
				donationType: ledger.donationType,
				totalBalance: sum(ledger.totalBalance).mapWith(Number),
			})
			.from(ledger)
			.where(and(eq(ledger.committee, data.committee)))
			.groupBy(
				ledger.userId,
				ledger.name,
				ledger.flat,
				ledger.committee,
				ledger.txnType,
				ledger.year,
				ledger.donationType,
			);
	}

	async buildingTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		const ledger = this.buildLedgerCte(tx);
		const config = await new ConfigRepo().getConfigValues(tx);
		return await tx
			.with(ledger)
			.select({
				building: ledger.building,
				year: ledger.year,
				total: sum(ledger.totalBalance).mapWith(Number),
			})
			.from(ledger)
			.where(
				and(
					eq(ledger.committee, data.committee),
					eq(ledger.txnType, TXN_TYPE.DONATION),
					not(isNull(ledger.building)),
					gte(ledger.year, config.activeYear - 1),
				),
			)
			.groupBy(ledger.building, ledger.year);
	}

	async getTransactions(
		tx: DbConnection,
		filters: z4.infer<typeof TxnFilterSchema>,
	) {
		try {
			const bookingsByDonation = this.buildBaseDonations(tx, filters);
			const transferLinks = this.buildTransferLinks(tx, filters);

			const { userId } = await auth();
			const page = Math.max(1, filters.page);
			const pageSize = PAGE_SIZE;
			const offset = (page - 1) * pageSize;
			const searchPattern = filters.query?.trim()
				? `%${filters.query.trim()}%`
				: undefined;

			// Shared WHERE conditions for both data and count queries
			const whereClause = and(
				filters.committee
					? eq(transactions.committee, filters.committee)
					: undefined,
				filters.year &&
					(filters.committee === COMMITTEE.CULTURAL ||
						filters.txnType === TXN_TYPE.DONATION)
					? eq(transactions.year, filters.year)
					: undefined,
				filters.txnType ? eq(transactions.txnType, filters.txnType) : undefined,
				filters.date
					? eq(transactions.date, new Date(filters.date))
					: undefined,
				filters.building && filters.txnType === TXN_TYPE.DONATION
					? eq(flats.building, filters.building)
					: undefined,
				filters.donationType && filters.txnType === TXN_TYPE.DONATION
					? eq(
							donations.type,
							filters.committee === COMMITTEE.CULTURAL
								? DONATION_TYPE.ANNADAAN
								: DONATION_TYPE.ITEMS,
						)
					: undefined,
				filters.mine && userId
					? eq(transactions.userId, userId)
					: filters.userId
						? eq(transactions.userId, filters.userId)
						: filters.txnType === TXN_TYPE.TRANSFER
							? lt(transactions.amountPaise, 0)
							: undefined,

				// Search across resident name, external donor name, or transaction remarks/description
				searchPattern
					? or(
							like(residents.name, searchPattern),
							like(residents.flatId, searchPattern),
							like(transactions.description, searchPattern),
						)
					: undefined,

				// Filter transactions containing a specific donation item
				filters.donationItemId
					? exists(
							tx
								.select({ one: sql`1` })
								.from(donationItemBookings)
								.where(
									and(
										eq(donationItemBookings.donationId, donations.txnId),
										eq(donationItemBookings.itemId, filters.donationItemId),
									),
								),
						)
					: undefined,
			);

			const orderClauses: SQL[] = [];
			if (filters.building) {
				orderClauses.push(asc(flats.building), asc(flats.flatNumber));
			}
			orderClauses.push(desc(transactions.date), desc(transactions.createdAt));

			// Execute data query and total count query in parallel
			const [rows, [{ total, totalAmt }]] = await Promise.all([
				tx
					.with(bookingsByDonation, transferLinks)
					.select({
						...getTableColumns(transactions),
						donation: donations,
						toUserId: transferLinks.toUserId,
						user: users,
						resident: residents,
						flat: flats,
						bookings: sql<
							BookingWithItem[]
						>`coalesce(${bookingsByDonation.bookings}, '[]')`.mapWith((val) =>
							typeof val === "string"
								? (JSON.parse(val) as BookingWithItem[])
								: val,
						),
					})
					.from(transactions)
					.innerJoin(users, eq(transactions.userId, users.id))
					.leftJoin(donations, eq(transactions.id, donations.txnId))
					.leftJoin(transferLinks, eq(transactions.id, transferLinks.linkId))
					.leftJoin(residents, eq(donations.residentId, residents.id))
					.leftJoin(flats, eq(residents.flatId, flats.id))
					.leftJoin(
						bookingsByDonation,
						eq(donations.txnId, bookingsByDonation.donationId),
					)
					.where(whereClause)
					.orderBy(...orderClauses)
					.limit(pageSize)
					.offset(offset),

				tx
					.select({
						total: sql<number>`count(*)`,
						totalAmt: sql<number>`coalesce(sum(transactions.amount),0)`,
					})
					.from(transactions)
					.innerJoin(users, eq(transactions.userId, users.id))
					.leftJoin(donations, eq(transactions.id, donations.txnId))
					.leftJoin(residents, eq(donations.residentId, residents.id))
					.leftJoin(flats, eq(residents.flatId, flats.id))
					.where(whereClause),
			]);

			const items = rows.map((row) => {
				const { donation, flat, resident, user, bookings, ...txn } = row;

				return {
					...txn,
					user,
					donation: donation ? { ...donation, resident, bookings } : null,
				} as FullTransaction;
			});

			return {
				items,
				total,
				totalAmt,
				page,
				pageSize,
				totalPages: Math.ceil(total / pageSize),
			} as TxnPage;
		} catch (err) {
			if (err instanceof DrizzleQueryError) {
				console.error({ error: err.cause, message: err.message });
			}
			console.error(err);
			throw new Error("Error in transactions");
		}
	}

	async findById(tx: DbConnection, data: Pick<DBTxn, "id">) {
		// Execute data query and total count query in parallel
		const txn = await tx.query.transactions.findFirst({
			where: (t) => eq(t.id, data.id),
			with: {
				user: true,
				donation: {
					with: {
						resident: true,
						bookings: {
							with: {
								item: { columns: { id: true, name: true, pricePaise: true } },
							},
							columns: { id: true, quantity: true, amountPaise: true },
						},
					},
				},
			},
		});
		if (!txn) throw new Error("Transaction not found");
		return txn as FullTransaction;
	}

	async getAvailableItems(
		tx: DbConnection,
		filters: z4.infer<typeof ItemFilterSchema>,
	) {
		try {
			const page = Math.max(1, filters.page);
			const pageSize = PAGE_SIZE;
			const offset = (page - 1) * pageSize;
			const searchPattern = filters.query?.trim()
				? `%${filters.query.trim()}%`
				: undefined;

			// Shared WHERE conditions for both data and count queries
			const whereClause = and(
				eq(donationItems.isAvailable, true),
				filters.committee
					? eq(donationItems.committee, filters.committee)
					: undefined,
				filters.year && filters.committee === COMMITTEE.CULTURAL
					? eq(donationItems.year, filters.year)
					: undefined,

				// Search across resident name, external donor name, or transaction remarks/description
				searchPattern ? or(like(donationItems.name, searchPattern)) : undefined,
			);

			// Execute data query and total count query in parallel
			const [rows, [{ total, totalAmt }]] = await Promise.all([
				tx
					.select({
						items: donationItems,
					})
					.from(donationItems)
					.where(whereClause)
					.orderBy(asc(donationItems.name))
					.limit(pageSize)
					.offset(offset),

				tx
					.select({
						total: count(donationItems.id).mapWith(Number),
						totalAmt:
							sql<number>`sum(${donationItems.amountPaise}-${donationItems.bookedAmtPaise})`.mapWith(
								Number,
							),
					})
					.from(donationItems)
					.where(whereClause),
			]);

			return {
				items: rows.map((r) => r.items) as DBDonationItem[],
				total,
				totalAmt,
				page,
				pageSize,
				totalPages: Math.ceil(total / pageSize),
			} as ItemPage;
		} catch (err) {
			if (err instanceof DrizzleQueryError) {
				console.error({ error: err.cause, message: err.message });
			}
			console.error(err);
			throw new Error("Error in donation items");
		}
	}

	async findByTransferKey(tx: DbConnection, transferKey: string) {
		if (!transferKey) return [];

		return await tx
			.select()
			.from(transactions)
			.where(eq(transactions.transferKey, transferKey));
	}

	async getBookingsById(tx: DbConnection, id: string) {
		return await tx
			.select()
			.from(donationItemBookings)
			.where(eq(donationItemBookings.donationId, id));
	}

	async insertTxn(tx: DbConnection, data: Omit<DBTxn, "id">) {
		return await tx
			.insert(transactions)
			.values({ ...data })
			.returning()
			.get();
	}

	async insertBooking(tx: DbConnection, data: DBBooking[]) {
		return await tx.insert(donationItemBookings).values(data);
	}

	async updateItemForBooking(
		tx: DbConnection,
		data: Pick<DBDonationItem, "id" | "committee" | "amountPaise" | "quantity">,
	) {
		const whereClause = and(
			eq(donationItems.id, data.id),
			data.committee === COMMITTEE.CULTURAL
				? gte(
						sql`${donationItems.quantity}-${donationItems.bookedQty}`,
						data.quantity,
					)
				: gte(
						sql`${donationItems.amountPaise}-${donationItems.bookedAmtPaise}`,
						data.amountPaise,
					),
		);

		const qty =
			data.committee === COMMITTEE.CULTURAL
				? sql<number>`${donationItems.bookedQty}+${data.quantity}`
				: sql<number>`${donationItems.bookedQty}`;
		const amt =
			data.committee === COMMITTEE.CULTURAL
				? sql<number>`(${donationItems.bookedQty}+${data.quantity})*${donationItems.pricePaise}`
				: sql<number>`${donationItems.bookedAmtPaise}+${data.amountPaise}`;
		const isAvailable =
			data.committee === COMMITTEE.CULTURAL
				? sql<boolean>`${donationItems.quantity}>${qty}`
				: sql<boolean>`${donationItems.amountPaise}>${amt}`;
		return await tx
			.update(donationItems)
			.set({ bookedQty: qty, bookedAmtPaise: amt, isAvailable })
			.where(whereClause)
			.returning()
			.get();
	}

	async updateItem(
		tx: DbConnection,
		data: Pick<DBDonationItem, "id" | "committee" | "amountPaise" | "quantity">,
	) {
		const whereClause = and(
			eq(donationItems.id, data.id),
			data.committee === COMMITTEE.CULTURAL
				? gte(sql`${donationItems.quantity}`, data.quantity)
				: gte(sql`${donationItems.amountPaise}`, data.amountPaise),
		);

		const isAvailable =
			data.committee === COMMITTEE.CULTURAL
				? sql<boolean>`${donationItems.quantity}>${data.quantity}`
				: sql<boolean>`${donationItems.amountPaise}>${data.amountPaise}`;
		return await tx
			.update(donationItems)
			.set({
				bookedQty: data.quantity,
				bookedAmtPaise: data.amountPaise,
				isAvailable,
			})
			.where(whereClause)
			.returning()
			.get();
	}

	async reverseItemBooking(
		tx: DbConnection,
		data: Pick<DBDonationItem, "id" | "committee" | "amountPaise" | "quantity">,
	) {
		const qty =
			data.committee === COMMITTEE.CULTURAL
				? sql<number>`${donationItems.bookedQty}-${data.quantity}`
				: sql<number>`${donationItems.bookedQty}`;
		const amt =
			data.committee === COMMITTEE.CULTURAL
				? sql<number>`(${donationItems.bookedQty}-${data.quantity})*${donationItems.pricePaise}`
				: sql<number>`${donationItems.bookedAmtPaise}-${data.amountPaise}`;

		return await tx
			.update(donationItems)
			.set({ bookedQty: qty, bookedAmtPaise: amt, isAvailable: true })
			.where(eq(donationItems.id, data.id));
	}

	async updateTxn(
		tx: DbConnection,
		data: Pick<
			DBTxn,
			| "id"
			| "amountPaise"
			| "date"
			| "isCashTxn"
			| "description"
			| "userId"
			| "loggedBy"
		>,
	) {
		const { id, ...values } = data;
		return await tx
			.update(transactions)
			.set({ ...values, updatedAt: new Date() })
			.where(eq(transactions.id, id))
			.returning()
			.get();
	}

	async deleteTxn(tx: DbConnection, key: string, isTransfer: boolean) {
		const whereClause = isTransfer
			? eq(transactions.transferKey, key)
			: eq(transactions.id, key);
		await tx.delete(transactions).where(whereClause);
		return true;
	}

	async insertDonation(tx: DbConnection, data: DBDonation) {
		return await tx
			.insert(donations)
			.values({ ...data })
			.returning()
			.get();
	}

	async updateDonation(
		tx: DbConnection,
		data: Omit<DBDonation, "type" | "isExternal">,
	) {
		const { txnId, ...values } = data;
		return await tx
			.update(donations)
			.set(values)
			.where(eq(donations.txnId, txnId))
			.returning()
			.get();
	}

	async deleteBookings(tx: DbConnection, txnId: string) {
		await tx
			.delete(donationItemBookings)
			.where(eq(donationItemBookings.donationId, txnId));
		return true;
	}
}
