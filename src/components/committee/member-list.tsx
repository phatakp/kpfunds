import { useMemberTotals } from "#/client/actions/txn.actions";
import { cn, normalizeMoney } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../ui/card";
import { MemberItem } from "./member-item";

type Props = {
	committee: Committee;
	year: number;
	isActiveMember: boolean;
	className?: string;
};

export function MemberList({
	committee,
	year,
	isActiveMember,
	className,
}: Props) {
	const { data: totals = [] } = useMemberTotals(committee);
	const grouped = Object.groupBy(totals, (t) => t.userId);
	const users = Object.entries(grouped)
		.map(([key, items]) => ({
			userId: key,
			name: items?.at(0)?.name,
			flat: items?.at(0)?.flat,
			items,
			total: normalizeMoney(
				items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
			),
		}))
		.sort((a, b) => b.total - a.total);

	return (
		<Card className="w-full bg-background p-0">
			<CardHeader className="pt-4">
				<CardTitle className="title text-xl">
					Active Member {isActiveMember ? "Balances" : "List"}
				</CardTitle>
				{isActiveMember && (
					<CardDescription>Click on row to see details</CardDescription>
				)}
			</CardHeader>
			<CardContent className={cn("grid w-full p-0 pb-6", className)}>
				{users.map((user, i) => (
					<MemberItem
						idx={i}
						user={user}
						isMember={isActiveMember}
						key={user.userId}
						committee={committee}
						year={year}
					/>
				))}
			</CardContent>
		</Card>
	);
}
