import { and, eq } from "drizzle-orm";
import {
	config,
	type DBConfig,
	type DBResident,
	flats,
	residents,
} from "#/db/schema";
import type { DbConnection } from "#/types/common";
import type { Building } from "#/types/enums";
import type { FlatIdCheck } from "#/types/users";

export class ConfigRepo {
	async getConfigValues(tx: DbConnection) {
		const config = await tx.query.config.findFirst();
		if (!config) throw new Error("Config not found");
		return config;
	}

	async getFlat(tx: DbConnection, data: FlatIdCheck) {
		const flat = await tx.query.flats.findFirst({
			where: and(
				eq(flats.building, data.building),
				eq(flats.flatNumber, data.flatNumber),
			),
		});
		if (!flat) throw new Error("Flat not found");
		return flat;
	}

	async getFlatsForBuilding(tx: DbConnection, building: Building) {
		const flat = await tx.query.flats.findMany({
			where: eq(flats.building, building),
			columns: { flatNumber: true },
		});
		return flat.map((f) => f.flatNumber);
	}

	async getResidentsForFlat(tx: DbConnection, flat: string) {
		const res = await tx.query.residents.findMany({
			where: eq(residents.flatId, flat),
		});
		return res as DBResident[];
	}

	async getResidentById(tx: DbConnection, id: string) {
		const res = await tx.query.residents.findFirst({
			where: eq(residents.id, id),
		});
		return res ?? (null as DBResident | null);
	}

	async updateConfig(tx: DbConnection, data: DBConfig) {
		const { id, ...values } = data;
		return await tx
			.update(config)
			.set(values)
			.where(eq(config.id, 1))
			.returning()
			.get();
	}

	async insertResident(
		tx: DbConnection,
		data: Omit<DBResident, "id" | "isOwner">,
	) {
		return await tx
			.insert(residents)
			.values({ ...data, id: `${data.name} (${data.flatId})`, isOwner: false })
			.returning()
			.get();
	}
}
