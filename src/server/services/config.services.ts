import type { DBConfig } from "#/db/schema";
import type { DbConnection } from "#/types/common";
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

	async updateConfig(tx: DbConnection, data: DBConfig) {
		return await this._repo.updateConfig(tx, data);
	}
}
export const configService = new ConfigService();
