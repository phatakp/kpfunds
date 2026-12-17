import { createFileRoute } from "@tanstack/react-router";
import { Background } from "#/components/shared/background";
import { NotAuthPage } from "#/components/shared/not-authorized-page";
import { TxnButton } from "#/components/txns/txn-button";
import { TxnList } from "#/components/txns/txn-list";
import { COMMITTEE } from "#/lib/constants";
import { isMemberActive } from "#/server/functions/users.fn";
import type { Committee } from "#/types/enums";

export const Route = createFileRoute("/$committee/transactions")({
	params: {
		parse: (rawParams) => {
			if (!Object.values(COMMITTEE).includes(rawParams.committee as Committee))
				throw new Error("Invalid route parameters");
			return {
				committee: rawParams.committee as Committee,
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
	const { isActiveMember, config } = Route.useRouteContext();
	const { committee } = Route.useParams();
	if (!isActiveMember) return <NotAuthPage />;
	return (
		<Background className="items-start w-full">
			<div className="flex flex-col gap-6">
				<div className="flex flex-col items-center justify-center gap-8 md:col-span-3 px-4 md:px-0">
					<h1 className="capitalize title text-2xl">
						{committee} Transactions
					</h1>
				</div>

				<div className="flex items-center justify-center gap-4 px-4">
					<TxnButton
						committee={committee}
						year={config.activeYear}
						size={"sm"}
					/>
				</div>

				<TxnList committee={committee} year={config.activeYear} />
			</div>
		</Background>
	);
}
