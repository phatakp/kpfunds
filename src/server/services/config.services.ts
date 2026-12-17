import type { DBConfig, DBResident } from "#/db/schema";
import type { DbConnection } from "#/types/common";
import type { Building } from "#/types/enums";
import type { FlatIdCheck } from "#/types/users";
import { ConfigRepo } from "@/server/repos/config.repo";

class ConfigService {
	_repo = new ConfigRepo();

	async getConfigValues(tx: DbConnection) {
		return await this._repo.getConfigValues(tx);
	}

	async getFlat(tx: DbConnection, data: FlatIdCheck) {
		return await this._repo.getFlat(tx, data);
	}

	async getFlatsForBuilding(tx: DbConnection, data: Building) {
		return await this._repo.getFlatsForBuilding(tx, data);
	}

	async getResidentsForFlat(tx: DbConnection, flat: string) {
		return await this._repo.getResidentsForFlat(tx, flat);
	}

	async getResidentById(tx: DbConnection, id: string) {
		return await this._repo.getResidentById(tx, id);
	}

	async updateConfig(tx: DbConnection, data: DBConfig) {
		return await this._repo.updateConfig(tx, data);
	}

	async insertResident(
		tx: DbConnection,
		data: Omit<DBResident, "id" | "isOwner">,
	) {
		return await this._repo.insertResident(tx, data);
	}
}
export const configService = new ConfigService();
