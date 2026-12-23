import { ArrowRight } from "lucide-react";
import { useCommitteeTotals } from "#/client/actions/txn.actions";
import { useJoinMember } from "#/client/actions/users.actions";
import { Amount } from "#/components/shared/amount";
import { cn, normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
import { BalanceCardLoader } from "@/components/shared/loaders/balance-card-loader";
import { TxnButton } from "@/components/txns/txn-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

type Props = {
	committee: Committee;
	year: number;
	isMember: boolean;
	isActiveMember: boolean;
	hideDetails?: boolean;
};
export function TotalBalance({
	committee,
	year,
	isMember,
	isActiveMember,
	hideDetails = false,
}: Props) {
	const { auth } = Route.useRouteContext();
	const { data: totals = [], isLoading } = useCommitteeTotals(committee);
	const { mutate: becomeMember } = useJoinMember();
	const currYear = totals
		.filter((t) => t.year === year)
		.sort((a, b) => (a.txnType > b.txnType ? 1 : -1));
	const otherYear = totals.filter((t) => t.year !== year);
	const currYearBalance = currYear.reduce((acc, b) => acc + b.totalBalance, 0);

	const total = totals.reduce((acc, b) => acc + b.totalBalance, 0);
	const grouped = Object.groupBy(otherYear, (t) => t.year);
	const otherYearBalance = Object.entries(grouped)
		.map(([key, items]) => ({
			year: key,
			totalBalance: items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
		}))
		.filter((t) => t.totalBalance !== 0);

	if (isLoading) return <BalanceCardLoader />;

	return (
		<Card className={cn("w-full card-bg", !hideDetails && "inverted")}>
			<CardHeader>
				<CardDescription
					className={cn("title text-lg sm:text-xl text-background/80")}
				>
					Current Committee Balance
				</CardDescription>
				<CardTitle>
					<Amount
						amount={normalizeMoney(total)}
						containerClass="justify-start"
						className={cn("text-background")}
						iconClass={cn("text-background/70")}
						animate
					/>
				</CardTitle>
			</CardHeader>
			{!hideDetails && (
				<CardContent className="p-0">
					{isActiveMember && (
						<div className="flex flex-col gap-2">
							{currYear.map((t) => (
								<div
									className="flex items-center justify-between px-4"
									key={`${t.txnType}-${t.donationType}`}
								>
									<span className="text-sm text-background capitalize ">{`${year} ${t.donationType ?? t.committee} ${t.txnType}s`}</span>
									<Amount
										amount={normalizeMoney(t.totalBalance)}
										className="text-base text-background"
										iconClass="text-background/70 size-3"
									/>
								</div>
							))}

							<div className="flex items-center justify-between bg-input/50 px-4 py-2">
								<span className="text-sm text-secondary-foreground capitalize">
									{`${year} Balance`}
								</span>
								<Amount
									amount={normalizeMoney(currYearBalance)}
									className="text-base text-secondary-foreground"
									iconClass="text-secondary-foreground size-3"
								/>
							</div>

							{otherYearBalance.map((t) => (
								<div
									className="flex items-center justify-between px-4"
									key={`${t.year}`}
								>
									<span className="text-sm text-background capitalize">{`${t.year} Balance`}</span>
									<Amount
										amount={normalizeMoney(t.totalBalance)}
										className="text-base text-background"
										iconClass="text-background/70 size-3"
									/>
								</div>
							))}
						</div>
					)}

					<div className="px-4">
						{!!auth.userId && !isMember && (
							<Button
								variant={"success"}
								onClick={() => becomeMember({ data: { committee } })}
							>
								Become a Member <ArrowRight />
							</Button>
						)}
						{!!auth.userId && isMember && !isActiveMember && (
							<Badge variant={"destructive"}>
								Membership Awaiting Approval
							</Badge>
						)}
					</div>
				</CardContent>
			)}
			{isActiveMember && !hideDetails && (
				<CardFooter>
					<TxnButton variant={"secondary"} committee={committee} year={year} />
				</CardFooter>
			)}
		</Card>
	);
}
