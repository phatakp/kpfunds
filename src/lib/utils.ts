import { formOptions } from "@tanstack/react-form";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import z4 from "zod/v4";
import type { DBDonationItem, DBResident, DBTxn, DBUser } from "#/db/schema";
import type { TxnFormSchema } from "#/integrations/zod/txn.schema";
import type { SelectOption } from "#/types/common";
import type {
	Building,
	Committee,
	DonationFilter,
	TxnType,
} from "#/types/enums";
import type {
	BookingRequest,
	DonationFormValues,
	FullDonation,
	FullTransaction,
	TxnFilterFormValues,
} from "#/types/txns";
import type { UserCheck } from "#/types/users";
import { COMMITTEE, DONATION_TYPE, TXN_TYPE } from "./constants";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function formatDate(date: Date | undefined) {
	if (!date) {
		return "";
	}
	return date.toLocaleDateString("en-US", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}

export function isValidDate(date: Date | undefined) {
	if (!date) {
		return false;
	}
	return !Number.isNaN(date.getTime());
}

export function amountFormatter(val: number, decimalPlaces: number = 0) {
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		currencyDisplay: "code",
		minimumFractionDigits: decimalPlaces,
		maximumFractionDigits: decimalPlaces,
	})
		.formatToParts(val)
		.map((p) => (p.type !== "literal" && p.type !== "currency" ? p.value : ""))
		.join("");
}

export function normalizeMoney(val: number, mult?: boolean, neg?: boolean) {
	if (!Number.isFinite(val)) throw new Error("Invalid amount");
	if (mult && neg) return Math.round(val) * -100;
	if (mult && !neg) return Math.round(val) * 100;
	if (!mult && neg) return (Math.round(val) / 100) * -1;
	return Math.round(val) / 100;
}

export function amountShortener(val: number) {
	let sign = "";
	if (val < 0) sign = "-";
	const amt = Math.abs(val);
	if (amt < 1000) return `${sign}${amt.toFixed(2)}`;
	if (amt < 100000) return `${sign}${(amt / 1000).toFixed(2)}K`;
	if (amt < 10000000) return `${sign}${(amt / 100000).toFixed(2)}L`;
	return `${sign}${(amt / 10000000).toFixed(2)}Cr`;
}

export const capitalize = (s: string) => {
	if (!s || s?.length === 0) return s;
	return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

export function getEnumOptions<T extends Record<string, string>>(
	enumObj: T,
): SelectOption[] {
	return (Object.values(enumObj) as [T[keyof T], ...T[keyof T][]]).map((o) => ({
		value: o,
		label: capitalize(o),
	}));
}

export function extractMessages(errorValue: unknown): string[] {
	if (!errorValue) return [];

	if (typeof errorValue === "string") {
		const trimmed = errorValue.trim();
		// Detect stringified ZodError arrays like '[{"code":"invalid_type",...}]'
		if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
			try {
				const parsed = JSON.parse(trimmed);
				return extractMessages(parsed);
			} catch {
				// Not valid JSON, treat as normal string message
			}
		}
		return [errorValue];
	}

	if (Array.isArray(errorValue)) {
		return errorValue.flatMap(extractMessages);
	}

	if (typeof errorValue === "object") {
		// Handle Zod issue object: { message, path?: string[] }
		if ("message" in errorValue && typeof errorValue.message === "string") {
			const path =
				"path" in errorValue &&
				Array.isArray(errorValue.path) &&
				errorValue.path.length > 0
					? `${errorValue.path.join(".")}: `
					: "";
			return [`${path}${errorValue.message}`];
		}

		// Handle root pathless errors in form errorMap
		if ("" in errorValue) {
			return extractMessages((errorValue as Record<string, unknown>)[""]);
		}
	}

	return [];
}

export function getLinks(
	committee: Committee,
	year: number,
	isActive: boolean,
) {
	return [
		{
			title: `${capitalize(committee)} Dashboard`,
			href: `/${committee}/${year}`,
			show: true,
		},
		{
			title: `${capitalize(committee)} Transactions`,
			href: `/${committee}/transactions`,
			show: isActive,
		},
		{
			title: `${committee === COMMITTEE.CULTURAL ? "Annadaan" : "Item Bookings"}`,
			href: `/${committee}/${year}/${committee === COMMITTEE.CULTURAL ? "annadaan" : "items"}`,
			show: isActive,
		},
	].filter((l) => l.show);
}

export const emptyToUndefined = (val: string | undefined) =>
	val === "" || val === "undefined" || !val ? undefined : val;

// Helper for optional strings: accepts string | undefined, converts "" -> undefined
export const optionalString = z4
	.string()
	.transform((val) =>
		val === "" || ["undefined", "null"].includes(val) || !val ? undefined : val,
	)
	.optional();

// Helper for optional enums: accepts Enum | "" | undefined, converts "" -> undefined
export const optionalEnum = <T extends Record<string, string>>(enumObj: T) =>
	z4
		.union([z4.enum(Object.values(enumObj) as [T[keyof T], ...T[keyof T][]])])
		.transform((val) => (val === "" ? undefined : val))
		.optional();

export function getDescription(
	data: z4.infer<typeof TxnFormSchema>,
	user: UserCheck,
	to?: boolean,
) {
	if (data.txnType === TXN_TYPE.DONATION && !!data.donation?.isExternal)
		return data.description as string;
	else if (data.txnType === TXN_TYPE.DONATION && !data.donation?.isExternal)
		return null;
	else if (data.txnType === TXN_TYPE.EXPENSE) return data.description as string;
	else if (data.txnType === TXN_TYPE.TRANSFER && to)
		return `Received from ${user.name} (${user.flatId})`;
	return `Transferred to ${user.name} (${user.flatId})`;
}

export function mapToDonation(
	txn: DBTxn,
	input: DonationFormValues,
	resident: DBResident | null,
) {
	return {
		txnId: txn.id,
		isExternal: input.isExternal,
		isAdditional: input.isAdditional,
		residentId: resident?.id ?? null,
		isConfirmed: input.isItemized ? input.isConfirmed : true,
		type:
			input.isItemized && txn.committee === COMMITTEE.CULTURAL
				? DONATION_TYPE.ANNADAAN
				: input.isItemized
					? DONATION_TYPE.ITEMS
					: null,
	};
}
export function maptoTxn(
	data: z4.infer<typeof TxnFormSchema> & { loggedBy: string },
	user: UserCheck,
	transferKey: string | null,
	now: Date,
	to?: boolean,
) {
	const {
		amount,
		date: dt_str,
		description,
		donation: donationInput,
		id,
		toUserId,
		isRecurring,
		dateRange,
		...input
	} = data;

	return {
		...input,
		userId:
			to && input.txnType === TXN_TYPE.TRANSFER
				? (toUserId as string)
				: input.userId,
		date: new Date(dt_str),
		transferKey,
		amountPaise:
			(to && input.txnType === TXN_TYPE.TRANSFER) ||
			input.txnType === TXN_TYPE.DONATION
				? normalizeMoney(amount, true)
				: normalizeMoney(amount, true, true),
		description: getDescription(data, user, !!to),
		createdAt: now,
		updatedAt: now,
		remarks: data.remarks ?? null,
	};
}

export function maptoRecurringExpenseTxn(
	data: z4.infer<typeof TxnFormSchema> & { loggedBy: string },
	date: Date,
	now: Date,
) {
	const {
		amount,
		donation: donationInput,
		id,
		toUserId,
		isRecurring,
		dateRange,
		...input
	} = data;

	return {
		...input,
		description: input.description as string,
		transferKey: null,
		date,
		amountPaise: normalizeMoney(amount, true, true),
		createdAt: now,
		updatedAt: now,
		remarks: data.remarks ?? null,
	};
}

export function mapToFullTxn(
	txn: DBTxn,
	user: DBUser,
	toUserId?: string,
	donation?: FullDonation,
) {
	return {
		...txn,
		toUserId,
		user,
		donation: donation ?? null,
	} as FullTransaction;
}

export function mapToItem(req: BookingRequest) {
	return {
		id: req.item.id,
		committee: req.item.committee,
		amountPaise: normalizeMoney(req.amount, true),
		quantity: normalizeMoney(req.quantity, true),
	};
}

export function mapToBooking(
	donationId: string,
	itemId: string,
	req: BookingRequest,
) {
	return {
		id: req.id,
		donationId,
		itemId,
		amountPaise: normalizeMoney(req.amount, true),
		quantity: normalizeMoney(req.quantity, true),
	};
}

export function mapToBookingWithItem(
	item: DBDonationItem,
	req: BookingRequest,
) {
	const { isAvailable, year, committee, ...rest } = item;
	return {
		id: req.id,
		item: rest,
		amountPaise: normalizeMoney(req.amount, true),
		quantity: normalizeMoney(req.quantity, true),
	};
}

export function maptoUpdateTxn(
	txn: DBTxn,
	data: z4.infer<typeof TxnFormSchema> & { loggedBy: string },
) {
	return {
		id: txn.id,
		userId: txn.txnType === TXN_TYPE.TRANSFER ? txn.userId : data.userId,
		date: new Date(data.date),
		isCashTxn: data.isCashTxn,
		isSelfFunded: data.isSelfFunded,
		loggedBy: data.loggedBy,
		remarks: data.remarks ?? null,

		amountPaise:
			txn.amountPaise < 0
				? normalizeMoney(data.amount, true, true)
				: normalizeMoney(data.amount, true),
		description:
			txn.txnType === TXN_TYPE.TRANSFER
				? txn.description
				: (data.description ?? null),
	};
}
export function defaultTxnFilters(committee: Committee, year: number) {
	return {
		committee,
		year,
		mine: false as boolean,
		isExternal: false as boolean,
		isAdditional: false as boolean,
		showInitial: false as boolean,
		page: 1,
		month: undefined,
		donation: undefined as DonationFilter | undefined,
		txnType: undefined as TxnType | undefined,
		building: undefined as Building | undefined,
		userId: undefined,
		query: undefined,
	} as TxnFilterFormValues;
}
export function getTxnFilterDefaultValues(committee: Committee, year: number) {
	const defaultValues = defaultTxnFilters(committee, year);
	return formOptions({
		defaultValues,
	});
}

export function getStepAmount(currAmt: number) {
	return currAmt > 100_000
		? 10_000
		: currAmt > 50_000
			? 5000
			: currAmt > 10_000
				? 1000
				: currAmt > 1000
					? 500
					: 100;
}

export function getStepQty(currQty: number) {
	return currQty > 20 ? 2 : currQty > 2 ? 1 : 0.5;
}

export function getDefaultBooking(
	committee: Committee,
	year: number,
	item?: DBDonationItem,
) {
	return {
		id: crypto.randomUUID(),
		quantity: item ? normalizeMoney(item.quantity - item.bookedQty) : 0,
		amount: item ? normalizeMoney(item.amountPaise - item.bookedAmtPaise) : 0,
		item: {
			id: item?.id ?? "",
			name: item?.name ?? "",
			committee: item?.committee ?? committee,
			year: item?.year ?? year,
			amount: normalizeMoney(item?.amountPaise ?? 0),
			quantity: normalizeMoney(item?.quantity ?? 0),
			price: normalizeMoney(item?.pricePaise ?? 0),
			bookedQty: normalizeMoney(item?.bookedQty ?? 0),
			bookedAmt: normalizeMoney(item?.bookedAmtPaise ?? 0),
		},
	};
}
