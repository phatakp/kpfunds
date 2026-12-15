import { createServerFn } from "@tanstack/react-start";
import { TxnSchema } from "#/integrations/zod/txn.schema";
import {
	assertActiveMemberMiddleware,
	baseMiddleware,
} from "@/server/middlewares";
import { txnService } from "@/server/services/txn.services";

export const getCommitteeTotal = createServerFn({ method: "GET" })
	.middleware([baseMiddleware])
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
	.middleware([baseMiddleware])
	.validator(TxnSchema.pick({ committee: true }))
	.handler(async ({ context, data }) => {
		try {
			return await txnService.getMemberTotals(context.db, data);
		} catch (error) {
			console.error(error);
			throw new Error("Member Total cannot be retrieved");
		}
	});
