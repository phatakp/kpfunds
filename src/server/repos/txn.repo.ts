import {
	and,
	DrizzleQueryError,
	eq,
	gte,
	isNull,
	not,
	sql,
	sum,
} from "drizzle-orm";
import {
	type DBTxn,
	donations,
	flats,
	residents,
	transactions,
	users,
} from "#/db/schema";
import { TXN_TYPE } from "#/lib/constants";
import type { DbConnection } from "#/types/common";
import { ConfigRepo } from "./config.repo";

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

	async memberTotals(tx: DbConnection, data: Pick<DBTxn, "committee">) {
		const ledger = this.buildLedgerCte(tx);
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
}
