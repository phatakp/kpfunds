import { createSelectSchema } from "drizzle-zod";
import z4 from "zod/v4";
import { transactions } from "#/db/schema";
import { BUILDING, COMMITTEE, DONATION_TYPE, TXN_TYPE } from "#/lib/constants";
import { emptyToUndefined } from "#/lib/utils";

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

export const TxnFormSchema = TxnSchema.pick({
	id: true,
	committee: true,
	year: true,
	txnType: true,
	isCashTxn: true,
	userId: true,
})
	.extend({
		amount: z4.coerce.number<number>(),
		description: z4.preprocess(emptyToUndefined, z4.string().optional()),
		toUserId: z4.preprocess(emptyToUndefined, z4.string().optional()),
		date: z4.string(),
		donation: z4.object({
			donorName: z4.preprocess(emptyToUndefined, z4.string().optional()),
			building: z4.preprocess(
				emptyToUndefined,
				z4.enum(Object.values(BUILDING)).optional(),
			),
			flat: z4.coerce.number<number>(),
			isExternal: z4.coerce.boolean<boolean>(),
		}),
	})
	.check((ctx) => {
		if (ctx.value.amount <= 0) {
			ctx.issues.push({
				code: "custom",
				message: "Amount is required",
				input: ctx.value.amount,
				path: ["amount"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (
			ctx.value.txnType === TXN_TYPE.DONATION &&
			!!ctx.value.donation?.isExternal &&
			!ctx.value.description
		) {
			ctx.issues.push({
				code: "custom",
				message: "Description is required",
				input: ctx.value.description,
				path: ["description"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (
			ctx.value.txnType === TXN_TYPE.DONATION &&
			!ctx.value.donation?.isExternal &&
			!ctx.value.donation?.donorName
		) {
			ctx.issues.push({
				code: "custom",
				message: "Donor Name is required",
				input: ctx.value.donation?.donorName,
				path: ["donation.donorName"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (
			ctx.value.txnType === TXN_TYPE.DONATION &&
			!ctx.value.donation?.isExternal &&
			!ctx.value.donation?.building
		) {
			ctx.issues.push({
				code: "custom",
				message: "Building is required",
				input: ctx.value.donation?.building,
				path: ["donation.building"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (
			ctx.value.txnType === TXN_TYPE.DONATION &&
			!ctx.value.donation?.isExternal &&
			!ctx.value.donation?.flat
		) {
			ctx.issues.push({
				code: "custom",
				message: "Flat is required",
				input: ctx.value.donation?.flat,
				path: ["donation.flat"],
				continue: true, // make this issue continuable (default: false)
			});
		}
	});
