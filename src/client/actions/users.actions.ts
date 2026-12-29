import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	allActiveMemberOptions,
	allMembers,
	isMemberOptions,
	USER_KEYS,
} from "#/client/queries/users.queries";
import { useModal } from "#/components/ui/modal";
import { errorToast, successToast } from "#/components/ui/toast";
import {
	insertMembership,
	insertProfile,
	updateMembership,
} from "#/server/functions/users.fn";
import type { Committee } from "#/types/enums";
import type { UserWithMembership } from "#/types/users";

export function useIsMember(committee: Committee) {
	return useQuery(isMemberOptions(committee));
}

export function useGetActiveMemberOptions(committee: Committee) {
	return useQuery(allActiveMemberOptions(committee));
}

export function useGetAllMembers(committee: Committee) {
	return useQuery(allMembers(committee));
}

export function useCreateProfile() {
	const queryClient = useQueryClient();
	const { modalId, closeModal } = useModal();
	return useMutation({
		mutationFn: insertProfile,
		onMutate: async (variables) => {
			// 1) Cancel in-flight refetches to prevent race conditions
			await queryClient.cancelQueries({
				queryKey: USER_KEYS.all,
			});
			// 2) Snapshot the previous state (for rollback)
			const previousUsers = queryClient.getQueryData<UserWithMembership[]>([
				"users",
			]);
			// 3) Optimistically update the cache
			queryClient.setQueryData(["users"], (old?: UserWithMembership[]) =>
				old
					? [
							{
								...variables.data,
								members: [],
							},

							...old,
						]
					: undefined,
			);
			return { previousUsers };
		},
		onSettled: () => {
			return queryClient.invalidateQueries({
				queryKey: USER_KEYS.all,
			});
		},
		onError: (error, _, context) => {
			errorToast("Error", error.message ?? "Could not process request");
			queryClient.setQueryData(["users"], context?.previousUsers);
		},
		onSuccess: () => {
			closeModal(modalId);
			successToast(`Profile created successfully`);
		},
	});
}

export function useJoinMember() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: insertMembership,

		onError: (error) => {
			errorToast("Error", error.message ?? "Could not process request");
		},
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: USER_KEYS.members(data.committee),
			});
			successToast(`Membership requested successfully`);
		},
	});
}

export function useUpdateMember() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: updateMembership,

		onError: (error) => {
			errorToast("Error", error.message ?? "Could not process request");
		},
		onSuccess: (data, variables) => {
			queryClient.invalidateQueries({
				queryKey: USER_KEYS.members(data.committee),
			});
			successToast(
				`Membership ${variables.data.isActive ? "activated" : "deactivated"} successfully`,
			);
		},
	});
}
