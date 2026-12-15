import { queryOptions } from "@tanstack/react-query";
import {
	getAllMembers,
	getAllUsers,
	isMemberActive,
} from "#/server/functions/users.fn";
import type { Committee } from "#/types/enums";

export const USER_KEYS = {
	all: ["users"] as const,
	members: ["users", "members"] as const,
	isMember: (committee: Committee) => ["users", "members", committee] as const,
};

export const allUserOptions = () =>
	queryOptions({
		queryKey: USER_KEYS.all,
		queryFn: getAllUsers,
	});

export const allMemberOptions = () =>
	queryOptions({
		queryKey: USER_KEYS.members,
		queryFn: getAllMembers,
	});

export const isMemberOptions = (committee: Committee) =>
	queryOptions({
		queryKey: USER_KEYS.isMember(committee),
		queryFn: async () => await isMemberActive({ data: { committee } }),
	});
