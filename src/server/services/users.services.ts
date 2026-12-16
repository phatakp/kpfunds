import type z4 from "zod/v4";
import type { DBMember, DBUser } from "#/db/schema";
import type { NewUserSchema } from "#/integrations/zod/user.schema";
import type { DbConnection } from "#/types/common";
import type { Member } from "#/types/users";
import { UserRepo } from "@/server/repos/users.repo";
import { configService } from "./config.services";

class UserService {
	_repo = new UserRepo();

	async findUserById(tx: DbConnection, id: DBUser["id"]) {
		return await this._repo.findUserById(tx, id);
	}

	async getAllUsers(tx: DbConnection) {
		return await this._repo.getAllUsers(tx);
	}

	async getAllMembers(tx: DbConnection, data: Pick<DBMember, "committee">) {
		return await this._repo.getAllMembers(tx, data);
	}

	async isMemberActive(
		tx: DbConnection,
		data: Pick<DBMember, "committee" | "userId">,
	) {
		return await this._repo.isMemberActive(tx, data);
	}

	async insertUser(tx: DbConnection, data: z4.infer<typeof NewUserSchema>) {
		const { building, flat, firstName, lastName, ...input } = data;
		const flatId = await configService.getFlat(tx, {
			building,
			flatNumber: flat,
		});
		return await this._repo.insertUser(tx, {
			...input,
			name: `${firstName} ${lastName}`,
			flatId: flatId.id,
			isAdmin: false,
			createdAt: new Date(),
			updatedAt: new Date(),
		});
	}

	async insertMembership(tx: DbConnection, data: Member) {
		return await this._repo.insertMembership(tx, data);
	}

	async updateMembership(tx: DbConnection, data: Member) {
		return await this._repo.updateMembership(tx, data);
	}
}
export const userService = new UserService();
