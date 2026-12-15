import { and, eq, gt, not, or, sql, sum } from "drizzle-orm";
import { unionAll } from "drizzle-orm/sqlite-core";
import { type DBTxn, donations, transactions, users } from "#/db/schema";
import type { DbConnection } from "#/types/common";

export class TxnRepo {
	buildLedgerCte(tx: DbConnection) {
		const txns = tx
			.select({
				userId: users.id,
				name: users.name,
				flat: users.flatId,
				committee: transactions.committee,
				txnType: transactions.txnType,
				year: transactions.year,
				donationType: donations.type,
				totalBalance: sql<number>`coalesce(sum(transactions.amount),0)`.as(
					"total_balance",
				),
			})
			.from(transactions)
			.innerJoin(users, eq(users.id, transactions.userId))
			.leftJoin(donations, eq(donations.txnId, transactions.id))
			.groupBy(
				users.id,
				users.name,
				users.flatId,
				transactions.committee,
				transactions.txnType,
				transactions.year,
				donations.type,
			);

		return tx.$with("ledger").as(txns);
	}

	async committeeTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		const ledger = this.buildLedgerCte(tx);
		return tx
			.with(ledger)
			.select({
				committee: ledger.committee,
				txnType: ledger.txnType,
				donationType: ledger.donationType,
				year: ledger.year,
				totalBalance: sum(ledger.totalBalance).mapWith(Number),
			})
			.from(ledger)
			.where(and(eq(ledger.committee, data.committee)))
			.groupBy(
				ledger.committee,
				ledger.txnType,
				ledger.donationType,
				ledger.year,
			)
			.having((s) => not(eq(s.totalBalance, 0)));
	}

	async memberTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		const ledger = this.buildLedgerCte(tx);
		return tx
			.with(ledger)
			.select({
				userId: ledger.userId,
				name: ledger.name,
				flat: ledger.flat,
				committee: ledger.committee,
				txnType: ledger.txnType,
				year: ledger.year,
				donationType: ledger.donationType,
				totalBalance: ledger.totalBalance,
			})
			.from(ledger)
			.where(and(eq(ledger.committee, data.committee)));
	}
}
