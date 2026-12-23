import { createServerFn } from "@tanstack/react-start";
import z4 from "zod/v4";
import {
	ItemFilterSchema,
	TxnFilterSchema,
	TxnFormSchema,
	TxnSchema,
} from "#/integrations/zod/txn.schema";
import {
	assertActiveMemberMiddleware,
	assertAdminMiddleware,
	assertAuthMiddleware,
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
	.validator(
		TxnSchema.pick({ committee: true }).extend({
			asOfDate: z4.union([z4.undefined(), z4.date()]),
		}),
	)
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

export const getAvailableItems = createServerFn({ method: "GET" })
	.middleware([baseMiddleware, withMetaLogger("/items")])
	.validator(ItemFilterSchema)
	.handler(async ({ context, data }) => {
		try {
			return await txnService.getAvailableItems(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Items cannot be retrieved");
		}
	});

export const createTxn = createServerFn({ method: "POST" })
	.middleware([baseMiddleware, withMetaLogger("/transactions")])
	.validator(TxnFormSchema)
	.handler(async ({ context, data }) => {
		try {
			if (!data.donation.isItemized && !context.userId)
				throw new Error("Not Authorized");
			return await txnService.insertTxn(context.db, {
				...data,
				loggedBy: context.userId ?? data.userId,
			});
		} catch (error) {
			console.error(error);
			throw new Error("Transaction cannot be created");
		}
	});

export const updateTxn = createServerFn({ method: "POST" })
	.middleware([assertAuthMiddleware, withMetaLogger("/transactions/update")])
	.validator(TxnFormSchema)
	.handler(async ({ context, data }) => {
		try {
			return await txnService.updateTxn(context.db, {
				...data,
				loggedBy: context.userId,
			});
		} catch (error) {
			console.error(error);
			throw new Error("Transaction cannot be updated");
		}
	});

export const deleteTxn = createServerFn({ method: "POST" })
	.middleware([assertAdminMiddleware, withMetaLogger("/transactions/delete")])
	.validator(TxnSchema.pick({ id: true }))
	.handler(async ({ context, data }) => {
		try {
			return await txnService.deleteTxn(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Transaction cannot be deleted");
		}
	});
