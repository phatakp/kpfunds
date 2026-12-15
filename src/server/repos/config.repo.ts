import { and, eq } from "drizzle-orm";
import { config, type DBConfig, flats } from "#/db/schema";
import type { DbConnection } from "#/types/common";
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

	async updateConfig(tx: DbConnection, data: DBConfig) {
		const { id, ...values } = data;
		return await tx
			.update(config)
			.set(values)
			.where(eq(config.id, 1))
			.returning()
			.get();
	}
}
