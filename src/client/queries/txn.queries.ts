import { queryOptions } from "@tanstack/react-query";
import type z4 from "zod/v4";
import type {
	ItemFilterSchema,
	TxnFilterSchema,
} from "#/integrations/zod/txn.schema";
import {
	getAvailableItems,
	getBuildingTotal,
	getCommitteeTotal,
	getMemberTotal,
	getTransactions,
} from "#/server/functions/txns.fn";
import type { Committee } from "#/types/enums";

export const TXN_KEYS = {
	all: ["txns"] as const,
	committeeTotals: (committee: Committee) =>
		["txns", "committee-totals", committee] as const,
	memberTotals: (committee: Committee, asOfDate?: Date) =>
		["txns", "member-totals", committee, asOfDate] as const,
	buildingTotals: (committee: Committee) =>
		["txns", "building-totals", committee] as const,
	filtered: (filters: z4.infer<typeof TxnFilterSchema>) =>
		[
			"txns",
			filters.committee,
			filters.txnType,
			filters.year,
			filters.building,
			filters.donationType,
			filters.donationItemId,
			filters.date,
			filters.mine,
			filters.page,
			filters.query,
			filters.userId,
		] as const,
	items: (filters: z4.infer<typeof ItemFilterSchema>) =>
		[
			"txns",
			"items",
			filters.committee,
			filters.year,
			filters.page,
			filters.query,
		] as const,
};

export const committeeTotalOptions = (committee: Committee) =>
	queryOptions({
		queryKey: TXN_KEYS.committeeTotals(committee),
		queryFn: async () => await getCommitteeTotal({ data: { committee } }),
	});

export const memberTotalOptions = (committee: Committee, asOfDate?: Date) =>
	queryOptions({
		queryKey: TXN_KEYS.memberTotals(committee, asOfDate),
		queryFn: async () =>
			await getMemberTotal({ data: { committee, asOfDate } }),
	});

export const buildingTotalOptions = (committee: Committee) =>
	queryOptions({
		queryKey: TXN_KEYS.buildingTotals(committee),
		queryFn: async () => await getBuildingTotal({ data: { committee } }),
	});

export const txnOptions = (filters: z4.infer<typeof TxnFilterSchema>) =>
	queryOptions({
		queryKey: TXN_KEYS.filtered(filters),
		queryFn: async () => await getTransactions({ data: filters }),
	});

export const itemOptions = (filters: z4.infer<typeof ItemFilterSchema>) =>
	queryOptions({
		queryKey: TXN_KEYS.items(filters),
		queryFn: async () => await getAvailableItems({ data: filters }),
	});
