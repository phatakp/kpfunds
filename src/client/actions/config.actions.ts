import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { errorToast, successToast } from "#/components/ui/toast";
import {
	insertResident,
	updateConfigValues,
} from "#/server/functions/config.fn";
import type { Building } from "#/types/enums";
import {
	CONFIG_KEYS,
	flatsForBuildingOptions,
	residentOptions,
	residentsOptions,
} from "@/client/queries/config.queries";

export function useGetFlatsForBuilding(building?: Building) {
	return useQuery(flatsForBuildingOptions(building));
}

export function useGetResidentsForFlat(building?: Building, flat?: number) {
	return useQuery(residentsOptions(building, flat));
}

export function useGetResident(id: string) {
	return useQuery(residentOptions(id));
}

export function useInsertResident() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: insertResident,

		onError: (error) => {
			errorToast("Error", error.message ?? "Could not process request");
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: CONFIG_KEYS.residents(data.flatId),
			});
			successToast(`Resident created successfully`);
		},
	});
}

export function useUpdateConfig() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: updateConfigValues,

		onError: (error) => {
			errorToast("Error", error.message ?? "Could not process request");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: CONFIG_KEYS.admin,
			});
			successToast(`Config updated successfully`);
		},
	});
}
