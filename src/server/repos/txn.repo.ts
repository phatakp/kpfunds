import { auth } from "@clerk/tanstack-react-start/server";
import { addMonths } from "date-fns";
import {
	and,
	asc,
	count,
	DrizzleQueryError,
	desc,
	eq,
	getTableColumns,
	gt,
	gte,
	isNull,
	like,
	lt,
	lte,
	not,
	or,
	type SQL,
	sql,
} from "drizzle-orm";
import {
	alias,
	type SelectedFields,
	type SQLiteColumn,
	unionAll,
} from "drizzle-orm/sqlite-core";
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
import type { ItemFilterSchema } from "#/integrations/zod/txn.schema";
import {
	COMMITTEE,
	DONATION_FILTER,
	DONATION_TYPE,
	PAGE_SIZE,
	TXN_TYPE,
} from "#/lib/constants";
import type { DbConnection } from "#/types/common";
import type { Building, Committee } from "#/types/enums";
import type {
	BookingWithItem,
	FullTransaction,
	ItemPage,
	TxnFilterFormValues,
	TxnPage,
} from "#/types/txns";

type GroupOption = "committee" | "member" | "building";
type RequiredSelectedFields<T> = {
	[K in keyof T]-?: Exclude<T[K], undefined>;
};

export function getSubqueryColumns<
	T extends { _: { selectedFields: Partial<SelectedFields> } },
>(sq: T): RequiredSelectedFields<T["_"]["selectedFields"]> {
	return sq._.selectedFields as RequiredSelectedFields<
		T["_"]["selectedFields"]
	>;
}

export class TxnRepo {
	toUserTxns = alias(transactions, "to_user_txns");

	buildLedgerCte(
		tx: DbConnection,
		option: GroupOption,
		committee: Committee,
		asOfDate?: Date,
	) {
		const groupCols: (SQLiteColumn | SQL)[] = [];
		if (option === "building") {
			groupCols.push(flats.building);
		}
		if (option === "member") {
			groupCols.push(users.id);
			groupCols.push(users.name);
			groupCols.push(users.flatId);
		}
		if (committee === COMMITTEE.CULTURAL) groupCols.push(transactions.year);

		const whereClause = and(
			eq(transactions.committee, committee),
			eq(transactions.isSelfFunded, false),
			asOfDate ? lte(transactions.date, asOfDate) : undefined,
			option === "building"
				? eq(transactions.txnType, TXN_TYPE.DONATION)
				: undefined,
			option === "building" ? not(isNull(flats.building)) : undefined,
			option === "building" ? isNull(donations.type) : undefined,
		);

		let query = tx
			.select({
				...(committee === COMMITTEE.CULTURAL && { year: transactions.year }),
				...(option === "building" && { building: flats.building }),
				...(option === "member" && {
					userId: users.id,
					name: users.name,
					flat: users.flatId,
				}),
				totalBalance:
					sql<number>`coalesce(sum(${transactions.amountPaise}), 0)`.as(
						"total_balance",
					),

				totalDonations:
					sql<number>`coalesce(sum(case when ${transactions.txnType} = ${TXN_TYPE.DONATION} then ${transactions.amountPaise} else 0 end), 0)`.as(
						"total_donations",
					),
				totalExpenses:
					sql<number>`coalesce(sum(case when ${transactions.txnType} = ${TXN_TYPE.EXPENSE} then ${transactions.amountPaise} else 0 end), 0)`.as(
						"total_expenses",
					),
				totalTransfers:
					sql<number>`coalesce(sum(case when ${transactions.txnType} = ${TXN_TYPE.TRANSFER} then ${transactions.amountPaise} else 0 end), 0)`.as(
						"total_transfers",
					),
				totalAdditional:
					sql<number>`coalesce(sum(case when ${donations.isAdditional} = true then ${transactions.amountPaise} else 0 end), 0)`.as(
						"total_additional",
					),
				totalExternal:
					sql<number>`coalesce(sum(case when ${donations.isExternal} = true then ${transactions.amountPaise} else 0 end), 0)`.as(
						"total_external",
					),
				totalItems:
					sql<number>`coalesce(sum(case when ${donations.type} is null then 0 else ${transactions.amountPaise} end), 0)`.as(
						"total_items",
					),
			})
			.from(transactions)
			.innerJoin(users, eq(users.id, transactions.userId))
			.leftJoin(donations, eq(donations.txnId, transactions.id))
			.leftJoin(residents, eq(donations.residentId, residents.id))
			.leftJoin(flats, eq(residents.flatId, flats.id))
			.where(whereClause)
			.orderBy((s) =>
				committee === COMMITTEE.CULTURAL
					? desc(transactions.year)
					: desc(s.totalBalance),
			)
			.$dynamic();

		if (groupCols.length > 0) query = query.groupBy(...groupCols);

		return tx.$with("ledger").as(query);
	}

	async committeeTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		const ledger = this.buildLedgerCte(tx, "committee", data.committee);
		return await tx
			.with(ledger)
			.select({
				...getSubqueryColumns(ledger),
				totalInitial:
					sql<number>`${ledger.totalDonations}- ${ledger.totalAdditional}- ${ledger.totalExternal} - ${ledger.totalItems}`.as(
						"total_initial",
					),
			})
			.from(ledger);
	}

	async memberTotals(
		tx: DbConnection,
		data: Pick<DBTxn, "committee"> & { asOfDate?: Date },
	) {
		const ledger = this.buildLedgerCte(
			tx,
			"member",
			data.committee,
			data.asOfDate,
		);
		return await tx
			.with(ledger)
			.select({
				...getSubqueryColumns(ledger),
				totalInitial:
					sql<number>`${ledger.totalDonations}- ${ledger.totalAdditional}- ${ledger.totalExternal} - ${ledger.totalItems}`.as(
						"total_initial",
					),
			})
			.from(ledger);
	}

	async buildingTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		const ledger = this.buildLedgerCte(tx, "building", data.committee);
		return await tx
			.with(ledger)
			.select({
				...getSubqueryColumns(ledger),
				totalInitial:
					sql<number>`${ledger.totalDonations}- ${ledger.totalAdditional}- ${ledger.totalExternal} - ${ledger.totalItems}`.as(
						"total_initial",
					),
			})
			.from(ledger);
	}

	buildBaseDonations(tx: DbConnection, data: TxnFilterFormValues) {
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

	buildTransferLinks(tx: DbConnection, data: TxnFilterFormValues) {
		// 1. CTE: Sender + Receiver Link
		const debitRows = tx
			.select({
				linkId: sql<typeof transactions.$inferSelect.id>`${transactions.id}`.as(
					"link_id",
				),
				fromUserId: sql<
					typeof transactions.$inferSelect.userId
				>`${transactions.userId}`.as("from_user_id"),
				toUserId: sql<
					typeof transactions.$inferSelect.userId
				>`${this.toUserTxns.userId}`.as("to_user_id"),
			})
			.from(transactions)
			.innerJoin(
				this.toUserTxns,
				eq(transactions.transferKey, this.toUserTxns.transferKey),
			)
			.where(
				and(
					eq(transactions.committee, data.committee),
					eq(transactions.txnType, TXN_TYPE.TRANSFER),
					lt(transactions.amountPaise, 0),
					not(eq(transactions.userId, this.toUserTxns.userId)),
					data.committee === COMMITTEE.CULTURAL
						? eq(transactions.year, data.year)
						: undefined,
				),
			);

		const creditRows = tx
			.select({
				linkId: sql<typeof transactions.$inferSelect.id>`${transactions.id}`.as(
					"link_id",
				),
				fromUserId: sql<
					typeof transactions.$inferSelect.userId
				>`${this.toUserTxns.userId}`.as("from_user_id"),
				toUserId: sql<
					typeof transactions.$inferSelect.userId
				>`${transactions.userId}`.as("to_user_id"),
			})
			.from(transactions)
			.innerJoin(
				this.toUserTxns,
				eq(transactions.transferKey, this.toUserTxns.transferKey),
			)
			.where(
				and(
					eq(transactions.committee, data.committee),
					eq(transactions.txnType, TXN_TYPE.TRANSFER),
					gt(transactions.amountPaise, 0),
					not(eq(transactions.userId, this.toUserTxns.userId)),
					data.committee === COMMITTEE.CULTURAL
						? eq(transactions.year, data.year)
						: undefined,
				),
			);

		return tx.$with("transfer_links").as(unionAll(debitRows, creditRows));
	}

	async getTransactions(tx: DbConnection, filters: TxnFilterFormValues) {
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
				filters.year && filters.committee === COMMITTEE.CULTURAL
					? eq(transactions.year, filters.year)
					: undefined,
				filters.txnType ? eq(transactions.txnType, filters.txnType) : undefined,
				filters.month
					? and(
							gte(
								transactions.date,
								new Date(
									new Date(filters.month).getFullYear(),
									new Date(filters.month).getMonth(),
									1,
								),
							),
							lt(
								transactions.date,
								addMonths(
									new Date(
										new Date(filters.month).getFullYear(),
										new Date(filters.month).getMonth(),
										1,
									),
									1,
								),
							),
						)
					: undefined,
				filters.building && filters.txnType === TXN_TYPE.DONATION
					? eq(flats.building, filters.building as Building)
					: undefined,
				filters.donation === DONATION_FILTER.ITEMS &&
					filters.txnType === TXN_TYPE.DONATION
					? eq(
							donations.type,
							filters.committee === COMMITTEE.CULTURAL
								? DONATION_TYPE.ANNADAAN
								: DONATION_TYPE.ITEMS,
						)
					: undefined,
				filters.donation === DONATION_FILTER.EXTERNAL &&
					filters.txnType === TXN_TYPE.DONATION
					? eq(donations.isExternal, true)
					: undefined,
				filters.donation === DONATION_FILTER.ADDITIONAL &&
					filters.txnType === TXN_TYPE.DONATION
					? eq(donations.isAdditional, true)
					: undefined,
				filters.donation === DONATION_FILTER.INITIAL &&
					filters.txnType === TXN_TYPE.DONATION
					? and(
							isNull(donations.type),
							eq(donations.isAdditional, false),
							eq(donations.isExternal, false),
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
							like(transactions.remarks, searchPattern),
						)
					: undefined,

				// Filter transactions containing a specific donation item
				// filters.donationItemId
				// 	? exists(
				// 			tx
				// 				.select({ one: sql`1` })
				// 				.from(donationItemBookings)
				// 				.where(
				// 					and(
				// 						eq(donationItemBookings.donationId, donations.txnId),
				// 						eq(donationItemBookings.itemId, filters.donationItemId),
				// 					),
				// 				),
				// 		)
				// 	: undefined,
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
						fromUserId: transferLinks.fromUserId,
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
					.leftJoin(transferLinks, eq(transactions.id, transferLinks.linkId))
					.innerJoin(
						users,
						filters.txnType === TXN_TYPE.TRANSFER
							? eq(transferLinks.fromUserId, users.id)
							: eq(transactions.userId, users.id),
					)
					.leftJoin(donations, eq(transactions.id, donations.txnId))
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
					.with(transferLinks)
					.select({
						total: sql<number>`count(*)`,
						totalAmt: sql<number>`coalesce(sum(transactions.amount),0)`,
					})
					.from(transactions)
					.leftJoin(transferLinks, eq(transactions.id, transferLinks.linkId))
					.innerJoin(
						users,
						filters.txnType === TXN_TYPE.TRANSFER
							? eq(transferLinks.fromUserId, users.id)
							: eq(transactions.userId, users.id),
					)
					.leftJoin(donations, eq(transactions.id, donations.txnId))
					.leftJoin(residents, eq(donations.residentId, residents.id))
					.leftJoin(flats, eq(residents.flatId, flats.id))
					.where(whereClause),
			]);

			const items = rows.map((row) => {
				const { donation, flat, resident, user, bookings, fromUserId, ...txn } =
					row;

				return {
					...txn,
					userId: txn.txnType === TXN_TYPE.TRANSFER ? fromUserId : txn.userId,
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
		});
		if (!txn) throw new Error("Transaction not found");
		const bookingsByDonation = this.buildBaseDonations(tx, {
			committee: txn.committee,
			year: txn.year,
		} as TxnFilterFormValues);
		const transferLinks = this.buildTransferLinks(tx, {
			committee: txn.committee,
			year: txn.year,
		} as TxnFilterFormValues);

		const row = await tx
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
			.where(eq(transactions.id, txn.id))
			.get();

		if (!row) throw new Error("Transaction not found");
		const { donation, flat, resident, user, bookings, ...rest } = row;

		return {
			...rest,
			user,
			donation: donation ? { ...donation, resident, bookings } : null,
		} as FullTransaction;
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
				tx.query.donationItems.findMany({
					where: whereClause,
					orderBy: [desc(donationItems.isAvailable), asc(donationItems.name)],
					limit: pageSize,
					offset,
					with: {
						bookings: {
							columns: { id: true, quantity: true, amountPaise: true },
							with: {
								donation: {
									columns: { residentId: true, isConfirmed: true },
								},
							},
						},
					},
				}),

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
				items: rows,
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

	async upsertDonation(tx: DbConnection, data: DBDonation) {
		const { txnId, ...values } = data;
		return await tx
			.insert(donations)
			.values({ ...data })
			.onConflictDoUpdate({
				target: donations.txnId,
				set: { ...values },
			})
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
