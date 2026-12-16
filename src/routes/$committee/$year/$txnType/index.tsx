import { createFileRoute } from "@tanstack/react-router";
import { NavigationForm } from "#/components/committee/navigation-form";
import { Background } from "#/components/shared/background";
import { NotAuthPage } from "#/components/shared/not-authorized-page";
import { TxnList } from "#/components/txns/txn-list";
import { COMMITTEE, TXN_TYPE } from "#/lib/constants";
import { isMemberActive } from "#/server/functions/users.fn";
import type { Committee, TxnType } from "#/types/enums";

export const Route = createFileRoute("/$committee/$year/$txnType/")({
	params: {
		parse: (rawParams) => {
			const year = Number(rawParams.year);
			const type = rawParams.txnType.slice(0, -1);
			if (
				!Object.values(COMMITTEE).includes(rawParams.committee as Committee) ||
				!Object.values(TXN_TYPE).includes(type as TxnType) ||
				!Number.isInteger(year)
			)
				throw new Error("Invalid route parameters");
			return {
				committee: rawParams.committee as Committee,
				year,
				txnType: rawParams.txnType,
			};
		},
	},
	beforeLoad: async ({ params }) => {
		const member = await isMemberActive({
			data: { committee: params.committee },
		});

		return {
			isActiveMember: !!member?.isActive,
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { isActiveMember } = Route.useRouteContext();
	const { committee, year, txnType: type } = Route.useParams();
	const txnType = type.slice(0, -1) as TxnType;
	if (!isActiveMember) return <NotAuthPage />;

	return (
		<Background className="items-start w-full">
			<div className="flex flex-col gap-6">
				<div className="flex flex-col items-center justify-center gap-8 md:col-span-3 px-4 md:px-0">
					<h1 className="capitalize title text-2xl">
						{committee} {txnType}s-{year}
					</h1>

					{isActiveMember && (
						<NavigationForm committee={committee} year={year} />
					)}
				</div>

				<TxnList committee={committee} txnType={txnType} year={year} />
			</div>
		</Background>
	);
}
