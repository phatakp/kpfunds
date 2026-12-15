import { queryOptions } from "@tanstack/react-query";
import {
	getBuildingTotal,
	getCommitteeTotal,
	getMemberTotal,
} from "#/server/functions/txns.fn";
import type { Committee } from "#/types/enums";

export const TXN_KEYS = {
	all: ["txns"] as const,
	committeeTotals: (committee: Committee) =>
		["txns", "committee-totals", committee] as const,
	memberTotals: (committee: Committee) =>
		["txns", "member-totals", committee] as const,
	buildingTotals: (committee: Committee) =>
		["txns", "building-totals", committee] as const,
};

export const committeeTotalOptions = (committee: Committee) =>
	queryOptions({
		queryKey: TXN_KEYS.committeeTotals(committee),
		queryFn: async () => await getCommitteeTotal({ data: { committee } }),
	});

export const memberTotalOptions = (committee: Committee) =>
	queryOptions({
		queryKey: TXN_KEYS.memberTotals(committee),
		queryFn: async () => await getMemberTotal({ data: { committee } }),
	});

export const buildingTotalOptions = (committee: Committee) =>
	queryOptions({
		queryKey: TXN_KEYS.buildingTotals(committee),
		queryFn: async () => await getBuildingTotal({ data: { committee } }),
	});
