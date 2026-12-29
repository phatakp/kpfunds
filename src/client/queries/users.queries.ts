import { queryOptions } from "@tanstack/react-query";
import {
	getAllActiveMembers,
	getAllUsers,
	isMemberActive,
} from "#/server/functions/users.fn";
import type { Committee } from "#/types/enums";

export const USER_KEYS = {
	all: ["users"] as const,
	members: (committee: Committee) => ["users", "members", committee] as const,
	active: (committee: Committee) =>
		["users", "members", "active", committee] as const,
	isMember: (committee: Committee) =>
		["users", "is-member", committee] as const,
};

export const allUserOptions = () =>
	queryOptions({
		queryKey: USER_KEYS.all,
		queryFn: getAllUsers,
	});

export const allActiveMemberOptions = (committee: Committee, userId?: string) =>
	queryOptions({
		queryKey: USER_KEYS.active(committee),
		queryFn: async () => {
			return (await getAllActiveMembers({ data: { committee } }))
				.filter((m) => m.committee === committee)
				.filter((m) => (userId ? m.userId !== userId : m))
				.filter((m) => !m.user.name.toLowerCase().includes("unknown"))
				.map((m) => ({
					label: `${m.user.name} (${m.user.flatId})`,
					value: m.userId,
				}))
				.sort((a, b) => (a.label > b.label ? 1 : -1));
		},
	});

export const allMembers = (committee: Committee) =>
	queryOptions({
		queryKey: USER_KEYS.members(committee),
		queryFn: async () =>
			await getAllActiveMembers({ data: { committee, getAll: true } }),
	});

export const isMemberOptions = (committee: Committee) =>
	queryOptions({
		queryKey: USER_KEYS.isMember(committee),
		queryFn: async () => await isMemberActive({ data: { committee } }),
	});
