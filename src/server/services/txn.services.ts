import type z4 from "zod/v4";
import type { DBTxn } from "#/db/schema";
import type {
	TxnFilterSchema,
	TxnFormSchema,
} from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import { mapToDonation, maptoTxn, maptoUpdateTxn } from "#/lib/utils";
import { TxnRepo } from "#/server/repos/txn.repo";
import type { DbConnection } from "#/types/common";
import type { Building } from "#/types/enums";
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
		return this._repo.deleteTxn(tx, data);
	}

	async insertTxn(
		tx: DbConnection,
		data: z4.infer<typeof TxnFormSchema> & { loggedBy: string },
	) {
		try {
			return await tx.transaction(async (t) => {
				const {
					amount,
					date: dt_str,
					description,
					donation: donationInput,
					id,
					toUserId,
					...input
				} = data;
				const isDonation = data.txnType === TXN_TYPE.DONATION;
				const isExternal = Boolean(donationInput?.isExternal);

				const user = await userService.isMemberActive(t, {
					committee: input.committee,
					userId: input.userId,
				});
				if (!user?.isActive) throw new Error("Not an active member");

				const flat =
					isDonation && !isExternal
						? await configService.getFlat(t, {
								building: donationInput?.building as Building,
								flatNumber: donationInput?.flat as number,
							})
						: null;
				const resident =
					isDonation && !isExternal && flat?.id
						? await configService.getResidentById(
								t,
								`${donationInput?.donorName} (${flat.id})`,
							)
						: null;
				let transferKey: string | null = null;
				const now = new Date();

				if (input.txnType === TXN_TYPE.TRANSFER) {
					const toUser = await userService.isMemberActive(t, {
						committee: input.committee,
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
						user,
						donation: donation ? { ...donation, resident, bookings: [] } : null,
					} as FullTransaction;
				}
				return {
					...txn,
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
				const {
					amount,
					date: dt_str,
					description,
					donation: donationInput,
					id,
					toUserId,
					...input
				} = data;
				const txn = await this._repo.findById(tx, { id: data.id });
				const isDonation = txn.txnType === TXN_TYPE.DONATION;
				const isExternal = Boolean(txn.donation?.isExternal);

				const flatId =
					isDonation &&
					!isExternal &&
					txn.donation?.resident?.flatId !==
						`${donationInput?.building}-${donationInput?.flat}`
						? (
								await configService.getFlat(t, {
									building: donationInput?.building as Building,
									flatNumber: donationInput?.flat as number,
								})
							).id
						: txn.donation?.resident?.flatId;
				const resident =
					isDonation &&
					!isExternal &&
					flatId &&
					txn.donation?.resident?.name !== donationInput?.donorName
						? await configService.getResidentById(
								t,
								`${donationInput?.donorName} (${flatId})`,
							)
						: txn.donation?.resident;

				const user = await userService.isMemberActive(t, {
					committee: input.committee,
					userId: input.userId,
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
