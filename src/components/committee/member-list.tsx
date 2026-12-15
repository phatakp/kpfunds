import { useMemberTotals } from "#/client/actions/txn.actions";
import { normalizeMoney } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import { MemberItem } from "./member-item";

type Props = {
	committee: Committee;
	year: number;
	isActiveMember: boolean;
};

export function MemberList({ committee, year, isActiveMember }: Props) {
	const { data: totals = [] } = useMemberTotals(committee);
	const grouped = Object.groupBy(totals, (t) => t.userId);
	const users = Object.entries(grouped).map(([key, items]) => ({
		userId: key,
		name: items?.at(0)?.name,
		flat: items?.at(0)?.flat,
		items,
		total: normalizeMoney(
			items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
		),
	}));

	return (
		<div className="flex flex-col gap-6 w-full bg-background">
			<h2 className="title text-xl">
				Active Member {isActiveMember ? "Balances" : "List"}
			</h2>
			<div className="grid md:grid-cols-2 gap-4 w-full">
				{users.map((user) => (
					<MemberItem
						user={user}
						isMember={isActiveMember}
						key={user.userId}
						committee={committee}
						year={year}
					/>
				))}
			</div>
		</div>
	);
}
