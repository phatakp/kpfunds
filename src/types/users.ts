import type { DBFlat, DBMember, DBUser } from "#/db/schema";

export type FlatIdCheck = Omit<DBFlat, "id">;
export type ShortUser = Pick<DBUser, "name" | "flatId">;
export type Member = Omit<DBMember, "createdAt" | "updatedAt">;
export type UserWithMembership = DBUser & {
	members: Member[];
};
export type UserCheck = DBUser & {
	isActive: boolean;
};
export type MemberWithUser = Member & {
	user: ShortUser;
};
