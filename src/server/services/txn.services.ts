import { addMonths } from "date-fns";
import type z4 from "zod/v4";
import type {
	DBBooking,
	DBDonation,
	DBResident,
	DBTxn,
	DBUser,
} from "#/db/schema";
import type {
	ItemFilterSchema,
	TxnFilterSchema,
	TxnFormSchema,
} from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import {
	capitalize,
	mapToBooking,
	mapToBookingWithItem,
	mapToDonation,
	mapToFullTxn,
	mapToItem,
	maptoRecurringExpenseTxn,
	maptoTxn,
	maptoUpdateTxn,
	normalizeMoney,
} from "#/lib/utils";
import { TxnRepo } from "#/server/repos/txn.repo";
import type { DbConnection } from "#/types/common";
import type {
	BookingWithItem,
	FullTransaction,
	TxnFormValues,
} from "#/types/txns";
import { configService } from "./config.services";
import { userService } from "./users.services";

export class TxnService {
	_repo = new TxnRepo();

	async getCommitteeTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		return this._repo.committeeTotals(tx, data);
	}

	async getMemberTotals(
		tx: DbConnection,
		data: Pick<DBTxn, "committee"> & { asOfDate?: Date },
	) {
		return this._repo.memberTotals(tx, data);
	}

	async getBuildingTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		return this._repo.buildingTotals(tx, data);
	}

	async getTransactions(
		tx: DbConnection,
		filters: z4.infer<typeof TxnFilterSchema>,
	) {
		return this._repo.getTransactions(tx, filters);
	}

	async getAvailableItems(
		tx: DbConnection,
		filters: z4.infer<typeof ItemFilterSchema>,
	) {
		return this._repo.getAvailableItems(tx, filters);
	}

	async deleteTxn(tx: DbConnection, data: Pick<DBTxn, "id">) {
		const txn = await this._repo.findById(tx, { id: data.id });
		const isTransfer = txn.txnType === TXN_TYPE.TRANSFER;
		const key = isTransfer ? (txn.transferKey as string) : txn.id;
		const isItemized = Boolean(txn.donation?.type);
		return await tx.transaction(async (t) => {
			if (isItemized) {
				const bookings = await this._repo.getBookingsById(t, txn.id);
				for (const booking of bookings) {
					await this._repo.reverseItemBooking(t, {
						id: booking.itemId,
						committee: txn.committee,
						amountPaise: booking.amountPaise,
						quantity: booking.quantity,
					});
				}
			}
			await this._repo.deleteTxn(t, key, isTransfer);
		});
	}

	async getOrInsertResident(
		tx: DbConnection,
		data: TxnFormValues & { loggedBy: string },
	) {
		const residentId = data.donation.residentId;
		const isDonation = data.txnType === TXN_TYPE.DONATION;
		const isExternal = Boolean(data.donation?.isExternal);

		let resident: DBResident | null = null;
		if (isDonation && !isExternal) {
			if (!residentId) throw new Error("Donor Resident required");
			if (data.donation.flatId)
				resident = await configService.insertResident(tx, {
					flatId: data.donation.flatId,
					name: capitalize(residentId),
				});
			else resident = await configService.getResidentById(tx, residentId);
		}
		return resident;
	}

	async insertItemized({
		tx,
		data,
		txn,
		donation,
		user,
		resident,
	}: {
		tx: DbConnection;
		data: TxnFormValues;
		txn: DBTxn;
		donation: DBDonation;
		user: DBUser;
		resident: DBResident | null;
	}) {
		const bookings: DBBooking[] = [];
		const resp: BookingWithItem[] = [];
		for (const req of data.donation.bookings) {
			const item = await this._repo.updateItemForBooking(tx, mapToItem(req));
			if (!item) throw new Error("Item not available anymore");
			bookings.push(mapToBooking(txn.id, item.id, req));
			resp.push(mapToBookingWithItem(item, req));
		}
		await this._repo.insertBooking(tx, bookings);
		return mapToFullTxn(txn, user, data.toUserId, {
			...donation,
			resident,
			residentId: resident?.id ?? null,
			bookings: resp,
		});
	}

	async updateItemized({
		tx,
		data,
		txn,
		donation,
		user,
		resident,
	}: {
		tx: DbConnection;
		data: TxnFormValues;
		txn: DBTxn;
		donation: DBDonation;
		user: DBUser;
		resident: DBResident | null;
	}) {
		const bookings: DBBooking[] = [];
		const resp: BookingWithItem[] = [];
		for (const req of data.donation.bookings) {
			const item = await this._repo.updateItem(tx, mapToItem(req));
			if (!item) throw new Error("Item not available anymore");
			bookings.push(mapToBooking(txn.id, item.id, req));
			resp.push(mapToBookingWithItem(item, req));
		}
		await this._repo.deleteBookings(tx, txn.id);
		await this._repo.insertBooking(tx, bookings);
		return mapToFullTxn(txn, user, data.toUserId, {
			...donation,
			resident,
			residentId: resident?.id ?? null,
			bookings: resp,
		});
	}

	async insertTxn(
		tx: DbConnection,
		data: TxnFormValues & { loggedBy: string },
	) {
		try {
			return await tx.transaction(
				async (t) => {
					const { committee, userId, toUserId } = data;
					const isItemized = Boolean(data.donation?.isItemized);
					const isTransfer = data.txnType === TXN_TYPE.TRANSFER;
					const isExpense = data.txnType === TXN_TYPE.EXPENSE;

					const user = await userService.isMemberActive(t, {
						committee,
						userId,
					});
					if (!user?.isActive) throw new Error("Not an active member");

					const resident = await this.getOrInsertResident(t, data);

					let transferKey: string | null = null;
					const now = new Date();

					if (isTransfer) {
						const toUser = await userService.isMemberActive(t, {
							committee,
							userId: toUserId as string,
						});
						if (!toUser?.isActive) throw new Error("Not an active member");

						transferKey = crypto.randomUUID();
						await this._repo.insertTxn(
							t,
							maptoTxn(data, toUser, transferKey, now, false),
						);
					}

					if (isExpense && data.isRecurring) {
						let date = new Date(data.dateRange.from as string);
						let txn = {
							...data,
							transferKey: null,
							amountPaise: normalizeMoney(data.amount, true, true),
							createdAt: now,
							updatedAt: now,
							date: new Date(data.date),
						} as DBTxn;
						while (date <= new Date(data.dateRange.to as string)) {
							txn = await this._repo.insertTxn(
								t,
								maptoRecurringExpenseTxn(data, date, now),
							);
							date = addMonths(date, 1);
						}
						return mapToFullTxn(txn, user, toUserId, undefined);
					}

					const txn = await this._repo.insertTxn(
						t,
						maptoTxn(data, user, transferKey, now, true),
					);
					if (txn.txnType === TXN_TYPE.DONATION) {
						const donation = await this._repo.insertDonation(
							t,
							mapToDonation(txn, data.donation, resident),
						);
						if (isItemized) {
							return await this.insertItemized({
								tx: t,
								data,
								txn,
								donation,
								user,
								resident,
							});
						}
						return mapToFullTxn(txn, user, toUserId, {
							...donation,
							resident,
							residentId: resident?.id ?? null,
							bookings: [],
						});
					}
					return mapToFullTxn(txn, user, toUserId, undefined);
				},
				{ behavior: "immediate" },
			);
		} catch (err) {
			console.error(err);
			throw new Error("Request could not be completed");
		}
	}

	async updateTxn(
		tx: DbConnection,
		data: z4.infer<typeof TxnFormSchema> & { loggedBy: string },
	) {
		try {
			return await tx.transaction(async (t) => {
				const { committee, userId, toUserId } = data;
				const txn = await this._repo.findById(tx, { id: data.id });
				const isDonation = txn.txnType === TXN_TYPE.DONATION;
				const isItemized = Boolean(data.donation?.isItemized);

				const resident = await this.getOrInsertResident(t, data);

				const user = await userService.isMemberActive(t, {
					committee,
					userId,
				});
				if (!user?.isActive) throw new Error("Not an active member");

				if (txn.txnType === TXN_TYPE.TRANSFER) {
					const txns = await this._repo.findByTransferKey(
						t,
						txn.transferKey as string,
					);
					const uTxns = await Promise.all(
						txns.map((tn) => this._repo.updateTxn(t, maptoUpdateTxn(tn, data))),
					);
					return uTxns
						.filter((t) => t.amountPaise < 0)
						.map((t) => ({
							...t,
							toUserId,
							user: txn.user,
							donation: null,
						}))[0] as FullTransaction;
				}

				const updatedTxn = await this._repo.updateTxn(
					t,
					maptoUpdateTxn(txn, data),
				);
				if (isDonation) {
					const donation = await this._repo.updateDonation(
						t,
						mapToDonation(txn, data.donation, resident),
					);

					if (isItemized && txn.amountPaise !== data.amount) {
						return await this.updateItemized({
							tx: t,
							data,
							txn: updatedTxn,
							donation,
							user,
							resident,
						});
					}

					return mapToFullTxn(updatedTxn, user, toUserId, {
						...donation,
						resident,
						residentId: resident?.id ?? null,
						bookings: [],
					});
				}
				return mapToFullTxn(updatedTxn, user, toUserId, undefined);
			});
		} catch (err) {
			console.error(err);
			throw new Error("Request could not be completed");
		}
	}
}

export const txnService = new TxnService();
