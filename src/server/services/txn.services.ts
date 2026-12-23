import type z4 from "zod/v4";
import type { DBBooking, DBResident, DBTxn } from "#/db/schema";
import type {
	ItemFilterSchema,
	TxnFilterSchema,
	TxnFormSchema,
} from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import {
	mapToBooking,
	mapToBookingWithItem,
	mapToDonation,
	mapToItem,
	maptoTxn,
	maptoUpdateTxn,
} from "#/lib/utils";
import { TxnRepo } from "#/server/repos/txn.repo";
import type { DbConnection } from "#/types/common";
import type { BookingWithItem, FullTransaction } from "#/types/txns";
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

	async insertTxn(
		tx: DbConnection,
		data: z4.infer<typeof TxnFormSchema> & { loggedBy: string },
	) {
		try {
			return await tx.transaction(
				async (t) => {
					const { committee, userId, toUserId } = data;
					const isDonation = data.txnType === TXN_TYPE.DONATION;
					const isExternal = Boolean(data.donation?.isExternal);
					const isItemized = Boolean(data.donation?.isItemized);

					const user = await userService.isMemberActive(t, {
						committee,
						userId,
					});
					if (!user?.isActive) throw new Error("Not an active member");

					const residentId = data.donation.residentId;
					let resident: DBResident | null = null;
					if (isDonation && !isExternal) {
						if (!residentId) throw new Error("Donor Resident required");
						if (data.donation.flatId)
							resident = await configService.insertResident(t, {
								flatId: data.donation.flatId,
								name: residentId,
							});
						else resident = await configService.getResidentById(t, residentId);
					}

					let transferKey: string | null = null;
					const now = new Date();

					if (data.txnType === TXN_TYPE.TRANSFER) {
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

					const txn = await this._repo.insertTxn(
						t,
						maptoTxn(data, user, transferKey, now, true),
					);
					if (txn.txnType === TXN_TYPE.DONATION) {
						const donation = await this._repo.insertDonation(
							t,
							mapToDonation(txn, isExternal, isItemized, resident),
						);
						if (isItemized) {
							const bookings: DBBooking[] = [];
							const resp: BookingWithItem[] = [];
							for (const req of data.donation.bookings) {
								const item = await this._repo.updateItemForBooking(
									t,
									mapToItem(req),
								);
								if (!item) throw new Error("Item not available anymore");
								bookings.push(mapToBooking(donation.txnId, item.id, req));
								resp.push(mapToBookingWithItem(item, req));
							}
							await this._repo.insertBooking(t, bookings);
							return {
								...txn,
								toUserId,
								user,
								donation: { ...donation, resident, bookings: resp },
							} as FullTransaction;
						}
						return {
							...txn,
							toUserId,
							user,
							donation: donation
								? { ...donation, resident, bookings: [] }
								: null,
						} as FullTransaction;
					}
					return {
						...txn,
						toUserId,
						user,
						donation: null,
					} as FullTransaction;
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
				const isExternal = Boolean(txn.donation?.isExternal);
				const isItemized = Boolean(data.donation?.isItemized);

				const residentId = data.donation.residentId;
				let resident: DBResident | null = null;
				if (isDonation && !isExternal) {
					if (!residentId) throw new Error("Donor Resident required");
					if (data.donation.flatId)
						resident = await configService.insertResident(t, {
							flatId: data.donation.flatId,
							name: residentId,
						});
					else resident = await configService.getResidentById(t, residentId);
				}

				const user = await userService.isMemberActive(t, { committee, userId });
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
						.filter((t) => t.id === txn.id)
						.map((t) => ({
							...t,
							user: txn.user,
							donation: null,
						}))[0] as FullTransaction;
				}

				const updatedTxn = await this._repo.updateTxn(
					t,
					maptoUpdateTxn(txn, data),
				);
				if (isDonation) {
					const donation = await this._repo.updateDonation(t, {
						txnId: txn.id,
						isConfirmed: true,
						residentId: resident?.id ?? null,
					});

					if (isItemized && txn.amountPaise !== data.amount) {
						const bookings: DBBooking[] = [];
						const resp: BookingWithItem[] = [];
						for (const req of data.donation.bookings) {
							const item = await this._repo.updateItem(t, mapToItem(req));
							if (!item) throw new Error("Item not available anymore");
							bookings.push(mapToBooking(txn.id, item.id, req));
							resp.push(mapToBookingWithItem(item, req));
						}
						await this._repo.deleteBookings(t, txn.id);
						await this._repo.insertBooking(t, bookings);
						return {
							...txn,
							toUserId,
							user,
							donation: { ...donation, resident, bookings: resp },
						} as FullTransaction;
					}

					return {
						...updatedTxn,
						toUserId,
						user,
						donation: { ...txn.donation, resident, residentId: resident?.id },
					} as FullTransaction;
				}
				return {
					...updatedTxn,
					toUserId,
					user,
					donation: null,
				} as FullTransaction;
			});
		} catch (err) {
			console.error(err);
			throw new Error("Request could not be completed");
		}
	}
}

export const txnService = new TxnService();
