import type z4 from "zod/v4";
import type { DBResident, DBTxn } from "#/db/schema";
import type {
	TxnFilterSchema,
	TxnFormSchema,
} from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import { mapToDonation, maptoTxn, maptoUpdateTxn } from "#/lib/utils";
import { TxnRepo } from "#/server/repos/txn.repo";
import type { DbConnection } from "#/types/common";
import type { FullTransaction } from "#/types/txns";
import { configService } from "./config.services";
import { userService } from "./users.services";

export class TxnService {
	_repo = new TxnRepo();

	async getCommitteeTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		return this._repo.committeeTotals(tx, data);
	}

	async getMemberTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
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

	async deleteTxn(tx: DbConnection, data: Pick<DBTxn, "id">) {
		const txn = await this._repo.findById(tx, { id: data.id });
		const isTransfer = txn.txnType === TXN_TYPE.TRANSFER;
		const key = isTransfer ? (txn.transferKey as string) : txn.id;
		return this._repo.deleteTxn(tx, key, isTransfer);
	}

	async insertTxn(
		tx: DbConnection,
		data: z4.infer<typeof TxnFormSchema> & { loggedBy: string },
	) {
		try {
			return await tx.transaction(async (t) => {
				const { committee, userId, toUserId } = data;
				const isDonation = data.txnType === TXN_TYPE.DONATION;
				const isExternal = Boolean(data.donation?.isExternal);

				const user = await userService.isMemberActive(t, { committee, userId });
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
						maptoTxn(data, toUser, transferKey, now, true),
					);
				}

				const txn = await this._repo.insertTxn(
					t,
					maptoTxn(data, user, transferKey, now),
				);
				if (txn.txnType === TXN_TYPE.DONATION) {
					const donation = await this._repo.insertDonation(
						t,
						mapToDonation(txn, isExternal, resident),
					);
					return {
						...txn,
						toUserId,
						user,
						donation: donation ? { ...donation, resident, bookings: [] } : null,
					} as FullTransaction;
				}
				return {
					...txn,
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
				if (isDonation)
					await this._repo.updateDonation(t, {
						txnId: txn.id,
						isConfirmed: true,
						residentId: resident?.id ?? null,
					});

				return {
					...updatedTxn,
					toUserId,
					user,
					donation: { ...txn.donation, resident, residentId: resident?.id },
				} as FullTransaction;
			});
		} catch (err) {
			console.error(err);
			throw new Error("Request could not be completed");
		}
	}
}

export const txnService = new TxnService();
