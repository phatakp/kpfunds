import { and, asc, eq } from "drizzle-orm";
import type { DbConnection } from "#/types/common";
import type {
	Member,
	MemberWithUser,
	UserCheck,
	UserWithMembership,
} from "#/types/users";
import {
	committeeMembers,
	type DBMember,
	type DBUser,
	users,
} from "@/db/schema";

export class UserRepo {
	async findUserById(tx: DbConnection, id: DBUser["id"]) {
		const user = await tx.query.users.findFirst({
			where: (t) => eq(t.id, id),
			with: {
				members: {
					columns: { committee: true, isActive: true, userId: true },
				},
			},
		});
		if (!user) return null;
		return user as UserWithMembership;
	}

	async getAllUsers(tx: DbConnection) {
		const users = await tx.query.users.findMany({
			with: {
				members: {
					columns: { committee: true, isActive: true, userId: true },
				},
			},
			orderBy: (t) => asc(t.name),
		});
		return users as UserWithMembership[];
	}

	async getAllActiveMembers(
		tx: DbConnection,
		data: Pick<DBMember, "committee"> & { getAll?: boolean },
	) {
		const members = await tx.query.committeeMembers.findMany({
			where: (t) =>
				and(
					eq(t.committee, data.committee),
					!data.getAll ? eq(t.isActive, true) : undefined,
				),
			columns: { createdAt: false, updatedAt: false },
			with: { user: { columns: { name: true, flatId: true } } },
			orderBy: (t) => asc(t.userId),
		});
		return members as MemberWithUser[];
	}

	async isMemberActive(
		tx: DbConnection,
		data: Pick<DBMember, "committee" | "userId">,
	) {
		const resp = await tx
			.select({ user: users, isActive: committeeMembers.isActive })
			.from(users)
			.innerJoin(committeeMembers, eq(committeeMembers.userId, users.id))
			.where(
				and(
					eq(committeeMembers.committee, data.committee),
					eq(committeeMembers.userId, data.userId),
				),
			)
			.get();
		return (resp ? { ...resp.user, isActive: resp.isActive } : undefined) as
			| UserCheck
			| undefined;
	}

	async insertUser(tx: DbConnection, data: DBUser) {
		const user = await tx
			.insert(users)
			.values(data)
			.onConflictDoNothing({
				target: [users.email],
			})
			.returning()
			.get();
		if (!user) throw new Error("Failed to create user");
		return user as DBUser;
	}

	async insertMembership(tx: DbConnection, data: Member) {
		const d = await tx.insert(committeeMembers).values(data).returning().get();
		if (!d) throw new Error("Failed to create membership");
		return d as DBMember;
	}

	async updateMembership(tx: DbConnection, data: Member) {
		const d = await tx
			.update(committeeMembers)
			.set({
				isActive: data.isActive,
				updatedAt: new Date(),
			})
			.where(
				and(
					eq(committeeMembers.committee, data.committee),
					eq(committeeMembers.userId, data.userId),
				),
			)
			.returning()
			.get();
		if (!d) throw new Error("Failed to updated membership");
		return d as DBMember;
	}
}
