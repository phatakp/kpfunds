import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { itemOptions } from "#/client/queries/txn.queries";
import { TxnPageLoader } from "#/components/shared/loaders/txn-page-loader";
import { YearSelect } from "#/components/shared/year-select";
import { ItemList } from "#/components/txns/item-list";
import { CartBtn } from "#/components/txns/txn-form/cart-btn";
import { COMMITTEE, DONATION_TYPE } from "#/lib/constants";
import { isMemberActive } from "#/server/functions/users.fn";
import type { Committee, DonationType } from "#/types/enums";

export const Route = createFileRoute("/$committee/$year/$donationType/")({
	params: {
		parse: (rawParams) => {
			const year = Number(rawParams.year);
			if (
				!Object.values(COMMITTEE).includes(rawParams.committee as Committee) ||
				!Object.values(DONATION_TYPE).includes(
					rawParams.donationType as DonationType,
				) ||
				!Number.isInteger(year)
			)
				throw new Error("Invalid route parameters");
			return {
				committee: rawParams.committee as Committee,
				donationType: rawParams.donationType as DonationType,
				year,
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
		context.queryClient.query(
			itemOptions({
				committee: params.committee,
				year: context.config.activeYear,
				page: 1,
			}),
		);
	},
	pendingComponent: TxnPageLoader,
	component: RouteComponent,
});

function RouteComponent() {
	const { committee, year, donationType } = Route.useParams();
	const { isActiveMember } = Route.useRouteContext();
	const navigate = useNavigate();

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col items-center justify-center md:flex-row md:justify-start gap-4 md:gap-8 px-4">
				<h1 className="capitalize title text-2xl text-center text-balance">
					{committee === COMMITTEE.CULTURAL ? donationType : "Temple Item"}{" "}
					Donations {committee === COMMITTEE.CULTURAL ? year : ""}
				</h1>
			</div>

			<div className="mx-auto md:mx-0 w-fit">
				{isActiveMember && committee === COMMITTEE.CULTURAL && (
					<YearSelect
						value={year.toString()}
						setValue={(v) =>
							navigate({
								to: ".",
								params: (old) => ({ ...old, year: Number(v) }),
							})
						}
					/>
				)}
			</div>

			<div className="flex flex-col w-full bg-background relative">
				<CartBtn committee={committee} year={year} />

				<ItemList committee={committee} year={year} />
			</div>
		</div>
	);
}
