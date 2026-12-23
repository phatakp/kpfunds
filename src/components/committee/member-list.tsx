import { useState } from "react";
import { useMemberTotals } from "#/client/actions/txn.actions";
import { cn, normalizeMoney } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { DateSelect } from "../shared/date-select";
import { BalanceCardLoader } from "../shared/loaders/balance-card-loader";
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
	const [date, setDate] = useState<string | undefined>(undefined);
	const { data: totals = [], isLoading } = useMemberTotals(
		committee,
		date ? new Date(date) : undefined,
	);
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

	if (isLoading) return <BalanceCardLoader />;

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
			<CardContent className={cn("grid w-full gap-6 p-0 pb-6", className)}>
				{isActiveMember && (
					<div className="px-4">
						<DateSelect value={date} setValue={setDate} />
					</div>
				)}

				{users.map((user, i) => (
					<MemberItem
						idx={i}
						user={user}
						isMember={isActiveMember}
						key={user.userId}
						committee={committee}
						year={year}
						asOfDate={date}
					/>
				))}
			</CardContent>
		</Card>
	);
}
