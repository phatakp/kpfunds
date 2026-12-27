import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
	buildingTotalOptions,
	committeeTotalOptions,
	memberTotalOptions,
} from "#/client/queries/txn.queries";
import { DonationStats } from "#/components/committee/donation-stats";
import { MemberList } from "#/components/committee/member-list";
import { TotalBalance } from "#/components/committee/total-balance";
import { TxnPageLoader } from "#/components/shared/loaders/txn-page-loader";
import { YearSelect } from "#/components/shared/year-select";
import { COMMITTEE } from "#/lib/constants";
import { isMemberActive } from "#/server/functions/users.fn";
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
	beforeLoad: async ({ params }) => {
		const member = await isMemberActive({
			data: { committee: params.committee },
		});

		return {
			isActiveMember: !!member?.isActive,
			isMember: !!member,
		};
	},
	loader: async ({ context, params }) => {
		context.queryClient.query(committeeTotalOptions(params.committee));
		context.queryClient.query(memberTotalOptions(params.committee));
		context.queryClient.query(buildingTotalOptions(params.committee));
	},
	pendingComponent: TxnPageLoader,
	component: RouteComponent,
});

function RouteComponent() {
	const { committee, year } = Route.useParams();
	const { isActiveMember, isMember, auth } = Route.useRouteContext();
	const navigate = useNavigate();
	const isCultural = committee === COMMITTEE.CULTURAL;

	if (!auth.userId || !isMember)
		return (
			<div className="flex flex-col items-center justify-center gap-8 px-4">
				<h1 className="capitalize title text-2xl">
					{committee}-{year}
				</h1>
				<TotalBalance
					committee={committee}
					year={year}
					isMember={isMember}
					isActiveMember={isActiveMember}
				/>
				<MemberList
					committee={committee}
					year={year}
					isActiveMember={isActiveMember}
					className="md:grid-cols-3"
				/>
			</div>
		);

	return (
		<div className="grid md:grid-cols-3 gap-6 px-4 md:px-0">
			<div className="flex flex-col items-center justify-center gap-8 md:col-span-3">
				<h1 className="capitalize title text-2xl">
					{committee}-{isCultural ? year : "Dashboard"}
				</h1>

				{isActiveMember && isCultural && (
					<YearSelect
						value={year?.toString()}
						setValue={(v) =>
							navigate({
								to: ".",
								params: (old) => ({ ...old, year: Number(v) }),
							})
						}
					/>
				)}
			</div>

			<div className="md:col-span-2">
				<TotalBalance
					committee={committee}
					year={year}
					isMember={isMember}
					isActiveMember={isActiveMember}
				/>
			</div>

			<div className="md:row-span-2">
				<MemberList
					committee={committee}
					year={year}
					isActiveMember={isActiveMember}
				/>
			</div>
			<div className="md:col-span-2">
				{isActiveMember && <DonationStats committee={committee} year={year} />}
			</div>
		</div>
	);
}
