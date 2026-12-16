import { useQuery } from "@tanstack/react-query";
import type z4 from "zod/v4";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import type { Committee } from "#/types/enums";
import {
	buildingTotalOptions,
	committeeTotalOptions,
	memberTotalOptions,
	txnOptions,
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

export function useGetTransactions(filters: z4.infer<typeof TxnFilterSchema>) {
	return useQuery(txnOptions(filters));
}
