import { createFileRoute } from "@tanstack/react-router";
import {
	committeeTotalOptions,
	txnOptions,
} from "#/client/queries/txn.queries";
import { TotalBalance } from "#/components/committee/total-balance";
import { Background } from "#/components/shared/background";
import { TxnPageLoader } from "#/components/shared/loaders/txn-page-loader";
import { NotAuthPage } from "#/components/shared/not-authorized-page";
import { SearchInput } from "#/components/txns/filters/search-input";
import { TxnFilterFormProvider } from "#/components/txns/filters/txn-filter-context";
import { TxnButton } from "#/components/txns/txn-button";
import { TxnList } from "#/components/txns/txn-list";
import { COMMITTEE } from "#/lib/constants";
import { cn } from "#/lib/utils";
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
			isMember: !!member,
		};
	},
	loader: async ({ context, params }) => {
		context.queryClient.query(committeeTotalOptions(params.committee));
		context.queryClient.query(
			txnOptions({
				committee: params.committee,
				year: context.config.activeYear,
				page: 1,
				mine: false,
				donationType: false,
			}),
		);
	},
	pendingComponent: TxnPageLoader,
	component: RouteComponent,
});

function RouteComponent() {
	const { isActiveMember, isMember, config } = Route.useRouteContext();
	const { committee } = Route.useParams();

	if (!isActiveMember) return <NotAuthPage />;
	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col items-center justify-center md:flex-row md:justify-start gap-4 md:gap-8 px-4">
				<h1 className="capitalize title text-2xl">{committee} Transactions</h1>
				<TxnButton
					variant={"secondary"}
					committee={committee}
					year={config.activeYear}
					size={"sm"}
				/>
			</div>

			<div className="px-4">
				<TotalBalance
					committee={committee}
					year={config.activeYear}
					isMember={isMember}
					isActiveMember={isActiveMember}
					hideDetails
				/>
			</div>

			<TxnFilterFormProvider committee={committee} year={config.activeYear}>
				<div className="flex flex-col w-full bg-background">
					<div className={cn("w-full my-2")}>
						<SearchInput />
					</div>

					<TxnList />
				</div>
			</TxnFilterFormProvider>
		</div>
	);
}
