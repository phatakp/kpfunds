import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Committee } from "#/types/enums";
import { COMMITTEE } from "./constants";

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

export function normalizeMoney(val: number, mult?: boolean) {
	if (!Number.isFinite(val)) throw new Error("Invalid amount");
	return mult ? Math.round(val) * 100 : Math.round(val) / 100;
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
	if (s.length === 0) return s;
	return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};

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
			href: `/${committee}/${year}/donations`,
			show: isActive,
		},
		{
			title: `${committee === COMMITTEE.CULTURAL ? "Annadaan" : "Item Bookings"}`,
			href: `/${committee}/${year}/donations/${committee === COMMITTEE.CULTURAL ? "annadaan" : "items"}`,
			show: isActive,
		},
	].filter((l) => l.show);
}
