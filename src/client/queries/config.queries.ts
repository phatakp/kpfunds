import { queryOptions } from "@tanstack/react-query";
import {
	getConfigValues,
	getFlatsForBuilding,
	getResidentById,
	getResidentsForFlat,
} from "#/server/functions/config.fn";
import type { Building } from "#/types/enums";

export const CONFIG_KEYS = {
	all: ["config"] as const,
	admin: ["config", "admin"] as const,
	flats: (building?: Building) => ["config", "flats", building] as const,
	resident: (id: string) => ["config", "resident", id] as const,
	residents: (flat?: string) => ["config", "residents", flat] as const,
};

export const configOptions = () =>
	queryOptions({
		queryKey: CONFIG_KEYS.admin,
		queryFn: getConfigValues,
	});

export const flatsForBuildingOptions = (building?: Building) =>
	queryOptions({
		queryKey: CONFIG_KEYS.flats(building),
		queryFn: async () => {
			return (await getFlatsForBuilding({ data: building })).map((m) => ({
				label: `${m}`,
				value: `${m}`,
			}));
		},
	});

export const residentsOptions = (building?: Building, flat?: number) =>
	queryOptions({
		queryKey: CONFIG_KEYS.residents(
			building && flat ? `${building}-${flat}` : undefined,
		),
		queryFn: async () => {
			return (
				await getResidentsForFlat({
					data: building && flat ? `${building}-${flat}` : undefined,
				})
			).map((m) => ({
				label: m,
				value: m,
			}));
		},
	});
export const residentOptions = (id: string) =>
	queryOptions({
		queryKey: CONFIG_KEYS.resident(id),
		queryFn: async () =>
			await getResidentById({
				data: id,
			}),
		enabled: id.length > 5,
	});
