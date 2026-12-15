import { useQuery } from "@tanstack/react-query";
import type { Committee } from "#/types/enums";
import {
	buildingTotalOptions,
	committeeTotalOptions,
	memberTotalOptions,
} from "@/client/queries/txn.queries";

export function useCommitteeTotals(committee: Committee) {
	return useQuery(committeeTotalOptions(committee));
}

export function useMemberTotals(committee: Committee) {
	return useQuery(memberTotalOptions(committee));
}

export function useBuildingTotals(committee: Committee) {
	return useQuery(buildingTotalOptions(committee));
}
