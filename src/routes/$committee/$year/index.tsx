import { createFileRoute } from "@tanstack/react-router";
import { MemberList } from "#/components/committee/member-list";
import { NavigationForm } from "#/components/committee/navigation-form";
import { TotalBalance } from "#/components/committee/total-balance";
import { Background } from "#/components/shared/background";
import { COMMITTEE } from "#/lib/constants";
import type { Committee } from "#/types/enums";

export const Route = createFileRoute("/$committee/$year/")({
	params: {
		parse: (rawParams) => {
			const year = Number(rawParams.year);
			if (
				!Object.values(COMMITTEE).includes(rawParams.committee as Committee) ||
				!Number.isInteger(year)
			)
				throw new Error("Invalid route parameters");
			return { committee: rawParams.committee as Committee, year };
		},
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { committee, year } = Route.useParams();

	return (
		<Background className="items-start w-full">
			<div className="flex flex-col gap-6 items-center w-full relative  px-4">
				<h1 className="capitalize title">
					{committee}-{year}
				</h1>

				<NavigationForm committee={committee} year={year} />

				<TotalBalance committee={committee} year={year} />
				<MemberList committee={committee} year={year} />
			</div>
		</Background>
	);
}
