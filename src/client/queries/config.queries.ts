import { queryOptions } from "@tanstack/react-query";
import {
	getConfigValues,
	getFlatsForBuilding,
	getResidentsForFlat,
} from "#/server/functions/config.fn";
import type { Building } from "#/types/enums";

export const CONFIG_KEYS = {
	all: ["config"] as const,
	flats: (building: Building) => ["config", "flats", building] as const,
	residents: (flat: string) => ["config", "residents", flat] as const,
};

export const configOptions = () =>
	queryOptions({
		queryKey: CONFIG_KEYS.all,
		queryFn: getConfigValues,
	});

export const flatsForBuildingOptions = (building?: Building) =>
	queryOptions({
		queryKey: CONFIG_KEYS.flats(building as Building),
		queryFn: async () => {
			return (await getFlatsForBuilding({ data: building as Building })).map(
				(m) => ({
					label: `${m}`,
					value: `${m}`,
				}),
			);
		},
		enabled: Boolean(building),
	});

export const residentsOptions = (building?: Building, flat?: number) =>
	queryOptions({
		queryKey: CONFIG_KEYS.residents(`${building}-${flat}`),
		queryFn: async () => {
			return (await getResidentsForFlat({ data: `${building}-${flat}` })).map(
				(m) => ({
					label: m.name,
					value: m.name,
				}),
			);
		},
		enabled: Boolean(building) && Boolean(flat),
	});
