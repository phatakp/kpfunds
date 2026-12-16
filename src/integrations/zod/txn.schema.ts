import { createSelectSchema } from "drizzle-zod";
import z4 from "zod/v4";
import { transactions } from "#/db/schema";
import { BUILDING, COMMITTEE, DONATION_TYPE, TXN_TYPE } from "#/lib/constants";

export const TxnSchema = createSelectSchema(transactions);
export const TxnFilterSchema = z4.object({
	committee: z4.enum(Object.values(COMMITTEE)),
	txnType: z4.enum(Object.values(TXN_TYPE)),
	year: z4.coerce.number<number>(),
	page: z4.coerce.number<number>(),
	mine: z4.coerce.boolean<boolean>(),
	building: z4.union([z4.enum(Object.values(BUILDING)), z4.undefined()]),
	donationType: z4.union([
		z4.enum(Object.values(DONATION_TYPE)),
		z4.undefined(),
	]),
	query: z4.union([z4.string(), z4.undefined()]),
	donationItemId: z4.union([z4.string(), z4.undefined()]),
	userId: z4.union([z4.string(), z4.undefined()]),
});
