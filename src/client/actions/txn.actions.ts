import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type z4 from "zod/v4";
import { useModal } from "#/components/ui/modal";
import { errorToast, successToast } from "#/components/ui/toast";
import type {
	ItemFilterSchema,
	TxnFilterSchema,
} from "#/integrations/zod/txn.schema";
import { capitalize } from "#/lib/utils";
import { createTxn, deleteTxn, updateTxn } from "#/server/functions/txns.fn";
import type { Committee } from "#/types/enums";
import {
	buildingTotalOptions,
	committeeTotalOptions,
	itemOptions,
	memberTotalOptions,
	TXN_KEYS,
	txnOptions,
} from "@/client/queries/txn.queries";
import { CONFIG_KEYS } from "../queries/config.queries";

export function useCommitteeTotals(committee: Committee) {
	return useQuery(committeeTotalOptions(committee));
}

export function useMemberTotals(committee: Committee, asofDate?: Date) {
	return useQuery(memberTotalOptions(committee, asofDate));
}

export function useBuildingTotals(committee: Committee) {
	return useQuery(buildingTotalOptions(committee));
}

export function useGetTransactions(filters: z4.infer<typeof TxnFilterSchema>) {
	return useQuery(txnOptions(filters));
}

export function useGetAvailableItems(
	filters: z4.infer<typeof ItemFilterSchema>,
) {
	return useQuery(itemOptions(filters));
}

export function useCreateTxn() {
	const queryClient = useQueryClient();
	const { modalId, closeModal } = useModal();
	return useMutation({
		mutationFn: createTxn,

		onError: (error) => {
			errorToast("Error", error.message ?? "Could not process request");
		},
		onSuccess: (data, variables) => {
			queryClient.invalidateQueries({
				queryKey: TXN_KEYS.all,
			});
			if (variables.data.donation.flatId)
				queryClient.invalidateQueries({ queryKey: CONFIG_KEYS.residents() });
			closeModal(modalId);
			successToast(`${capitalize(data.txnType)} added successfully`);
		},
	});
}

export function useUpdateTxn() {
	const queryClient = useQueryClient();
	const { modalId, closeModal } = useModal();
	return useMutation({
		mutationFn: updateTxn,

		onError: (error) => {
			errorToast("Error", error.message ?? "Could not process request");
		},
		onSuccess: (data, variables) => {
			queryClient.invalidateQueries({
				queryKey: TXN_KEYS.all,
			});
			if (variables.data.donation.flatId)
				queryClient.invalidateQueries({ queryKey: CONFIG_KEYS.residents() });
			closeModal(modalId);
			successToast(`${capitalize(data.txnType)} updated successfully`);
		},
	});
}

export function useDeleteTxn() {
	const queryClient = useQueryClient();
	const { modalId, closeModal } = useModal();
	return useMutation({
		mutationFn: deleteTxn,

		onError: (error) => {
			errorToast("Error", error.message ?? "Could not process request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: TXN_KEYS.all,
			});
			closeModal(modalId);
			successToast(`Transaction deleted successfully`);
		},
	});
}
