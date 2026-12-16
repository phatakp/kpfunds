import { createServerFn } from "@tanstack/react-start";
import { TxnFilterSchema, TxnSchema } from "#/integrations/zod/txn.schema";
import {
	assertActiveMemberMiddleware,
	baseMiddleware,
	withMetaLogger,
} from "@/server/middlewares";
import { txnService } from "@/server/services/txn.services";

export const getCommitteeTotal = createServerFn({ method: "GET" })
	.middleware([baseMiddleware, withMetaLogger("/committee/totals")])
	.validator(TxnSchema.pick({ committee: true }))
	.handler(async ({ context, data }) => {
		try {
			return await txnService.getCommitteeTotals(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Committee Total cannot be retrieved");
		}
	});

export const getMemberTotal = createServerFn({ method: "GET" })
	.middleware([baseMiddleware, withMetaLogger("/member/totals")])
	.validator(TxnSchema.pick({ committee: true }))
	.handler(async ({ context, data }) => {
		try {
			return await txnService.getMemberTotals(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Member Total cannot be retrieved");
		}
	});

export const getBuildingTotal = createServerFn({ method: "GET" })
	.middleware([assertActiveMemberMiddleware])
	.validator(TxnSchema.pick({ committee: true }))
	.handler(async ({ context, data }) => {
		try {
			return await txnService.getBuildingTotals(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Building Total cannot be retrieved");
		}
	});

export const getTransactions = createServerFn({ method: "GET" })
	.middleware([baseMiddleware, withMetaLogger("/transactions")])
	.validator(TxnFilterSchema)
	.handler(async ({ context, data }) => {
		try {
			return await txnService.getTransactions(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Transactions cannot be retrieved");
		}
	});
