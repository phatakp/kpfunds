import { createFileRoute } from "@tanstack/react-router";
import { AllMemberList } from "#/components/admin/all-member-list";
import { ConfigForm } from "#/components/admin/config-form";
import { NotAuthPage } from "#/components/shared/not-authorized-page";

export const Route = createFileRoute("/admin")({
	component: RouteComponent,
});

function RouteComponent() {
	const { auth } = Route.useRouteContext();
	if (auth.role !== "ADMIN") return <NotAuthPage />;

	return (
		<div className="flex flex-col gap-6 p-4">
			<h1 className="capitalize title text-2xl">Hello Admin!</h1>

			<div className="w-full max-w-sm mx-auto">
				<ConfigForm />
			</div>

			<AllMemberList />
		</div>
	);
}
