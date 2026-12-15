import { createFileRoute, redirect } from "@tanstack/react-router";
import { ProfileForm } from "#/components/profile/profile-form";
import { Modal } from "#/components/ui/modal";
import { COMMITTEE } from "#/lib/constants";
import { cn } from "#/lib/utils";
import { getMe } from "#/server/functions/users.fn";

export const Route = createFileRoute("/profile")({
	component: RouteComponent,
	loader: async ({ context }) => {
		const user = await getMe();
		if (user?.id)
			throw redirect({
				to: "/$committee/$year",
				params: {
					committee: COMMITTEE.CULTURAL,
					year: context.config.activeYear,
				},
			});
	},
});

function RouteComponent() {
	return (
		<Modal
			headerClass={cn(
				"bg-linear-to-br from-primary via-primary/60 to-primary/30 p-4 text-primary-foreground rounded-t-lg text-xl",
			)}
			closeBtnClass="text-primary-foreground hover:text-accent"
			btnClass="w-fit"
			title={`Create Profile`}
			initOpen
			content={<ProfileForm />}
		>
			{""}
		</Modal>
	);
}
