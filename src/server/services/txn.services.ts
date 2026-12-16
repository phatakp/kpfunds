import type z4 from "zod/v4";
import type { DBTxn } from "#/db/schema";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import { TxnRepo } from "#/server/repos/txn.repo";
import type { DbConnection } from "#/types/common";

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
}

export const txnService = new TxnService();
