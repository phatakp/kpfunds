import { createSelectSchema } from "drizzle-zod";
import z4 from "zod/v4";
import { donationItemBookings, donationItems, transactions } from "#/db/schema";
import {
	BUILDING,
	COMMITTEE,
	DONATION_FILTER,
	TXN_TYPE,
} from "#/lib/constants";
import { emptyToUndefined, optionalEnum } from "#/lib/utils";

export const TxnSchema = createSelectSchema(transactions);
export const BookingSchema = createSelectSchema(donationItemBookings);
export const DonationItemSchema = createSelectSchema(donationItems);

export const TxnFilterSchema = z4.object({
	committee: z4.enum(Object.values(COMMITTEE)),
	txnType: optionalEnum(TXN_TYPE),
	year: z4.coerce.number<number>(),
	page: z4.coerce.number<number>(),
	mine: z4.coerce.boolean<boolean>(),
	building: z4.preprocess(
		emptyToUndefined,
		z4.enum(Object.values(BUILDING)).optional(),
	),
	donation: z4.preprocess(
		emptyToUndefined,
		z4.enum(Object.values(DONATION_FILTER)).optional(),
	),
	month: z4.preprocess(emptyToUndefined, z4.string().optional()),
	query: z4.preprocess(emptyToUndefined, z4.string().optional()),
	userId: z4.preprocess(emptyToUndefined, z4.string().optional()),
});

export const ItemFilterSchema = z4.object({
	committee: z4.enum(Object.values(COMMITTEE)),
	year: z4.coerce.number<number>(),
	page: z4.coerce.number<number>(),
	query: z4.preprocess(emptyToUndefined, z4.string().optional()),
});

export const BookingFormSchema = BookingSchema.pick({ id: true }).extend({
	quantity: z4.coerce.number<number>(),
	amount: z4.coerce.number<number>(),
	item: DonationItemSchema.pick({
		id: true,
		name: true,
		committee: true,
		year: true,
	}).extend({
		quantity: z4.coerce.number<number>(),
		price: z4.coerce.number<number>(),
		amount: z4.coerce.number<number>(),
		bookedQty: z4.coerce.number<number>(),
		bookedAmt: z4.coerce.number<number>(),
	}),
});

export const DonationFormSchema = z4.object({
	residentId: z4.preprocess(emptyToUndefined, z4.string().optional()),
	flatId: z4.preprocess(emptyToUndefined, z4.string().optional()),
	isExternal: z4.coerce.boolean<boolean>(),
	isItemized: z4.coerce.boolean<boolean>(),
	isAdditional: z4.coerce.boolean<boolean>(),
	isConfirmed: z4.coerce.boolean<boolean>(),
	bookings: z4.array(BookingFormSchema),
});

export const TxnFormSchema = TxnSchema.pick({
	id: true,
	committee: true,
	year: true,
	txnType: true,
	isCashTxn: true,
	isSelfFunded: true,
	userId: true,
})
	.extend({
		amount: z4.coerce.number<number>(),
		isRecurring: z4.coerce.boolean<boolean>(),
		dateRange: z4.object({
			from: z4.preprocess(emptyToUndefined, z4.string().optional()),
			to: z4.preprocess(emptyToUndefined, z4.string().optional()),
		}),
		remarks: z4.preprocess(emptyToUndefined, z4.string().optional()),
		description: z4.preprocess(emptyToUndefined, z4.string().optional()),
		toUserId: z4.preprocess(emptyToUndefined, z4.string().optional()),
		date: z4.string(),
		donation: DonationFormSchema,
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
			((ctx.value.txnType === TXN_TYPE.DONATION &&
				!!ctx.value.donation?.isExternal) ||
				ctx.value.txnType === TXN_TYPE.EXPENSE) &&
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
			!ctx.value.donation?.residentId
		) {
			ctx.issues.push({
				code: "custom",
				message: "Donor is required",
				input: ctx.value.donation?.residentId,
				path: ["donation.residentId"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (
			ctx.value.txnType === TXN_TYPE.DONATION &&
			!ctx.value.donation?.isExternal &&
			!ctx.value.donation?.residentId &&
			!ctx.value.donation?.flatId
		) {
			ctx.issues.push({
				code: "custom",
				message: "Flat is required",
				input: ctx.value.donation?.flatId,
				path: ["donation.flatId"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (ctx.value.txnType === TXN_TYPE.TRANSFER && !ctx.value.toUserId) {
			ctx.issues.push({
				code: "custom",
				message: "Receiver is required",
				input: ctx.value.toUserId,
				path: ["toUserId"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (ctx.value.txnType !== TXN_TYPE.EXPENSE && ctx.value.isSelfFunded) {
			ctx.issues.push({
				code: "custom",
				message: "Only for expense txns",
				input: ctx.value.isSelfFunded,
				path: ["isSelfFunded"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (ctx.value.txnType !== TXN_TYPE.EXPENSE && ctx.value.isRecurring) {
			ctx.issues.push({
				code: "custom",
				message: "Only for expense txns",
				input: ctx.value.isRecurring,
				path: ["isRecurring"],
				continue: true, // make this issue continuable (default: false)
			});
		}

		if (
			ctx.value.isRecurring &&
			(!ctx.value.dateRange.from || !ctx.value.dateRange.to)
		) {
			ctx.issues.push({
				code: "custom",
				message: "Range required from recurring txns",
				input: ctx.value.dateRange,
				path: ["dateRange"],
				continue: true, // make this issue continuable (default: false)
			});
		}
	});
