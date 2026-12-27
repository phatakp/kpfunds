import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useCommitteeTotals } from "#/client/actions/txn.actions";
import { useJoinMember } from "#/client/actions/users.actions";
import { Amount } from "#/components/shared/amount";
import { COMMITTEE, TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
import { BalanceCardLoader } from "@/components/shared/loaders/balance-card-loader";
import { TxnButton } from "@/components/txns/txn-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
	const isCultural = committee === COMMITTEE.CULTURAL;
	const { data: totals = [], isLoading } = useCommitteeTotals(committee);
	const { mutate: becomeMember } = useJoinMember();
	let currYear: Record<string, any>[] = totals
		.filter((t) => (isCultural ? t.year === year : t))
		.sort((a, b) => (a.txnType > b.txnType ? 1 : -1));
	if (!isCultural) {
		const grp = Object.groupBy(
			currYear,
			(t) =>
				`${t.committee}_${t.txnType}_${t.donationType}_${t.isAdditional}_${t.isExternal}`,
		);
		currYear = Object.entries(grp).map(([_, items]) => {
			const item = items?.at(0);
			return {
				committee: item?.committee,
				txnType: item?.txnType,
				year: item?.year,
				donationType: item?.donationType,
				isAdditional: item?.isAdditional,
				isExternal: item?.isExternal,
				totalBalance: items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
			};
		});
	}

	const otherYear = totals.filter((t) => t.year !== year);

	const currYearBalance = currYear.reduce((acc, b) => acc + b.totalBalance, 0);
	const totalDonations = currYear
		.filter((t) => t.txnType === TXN_TYPE.DONATION)
		.reduce((acc, b) => acc + b.totalBalance, 0);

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
					className={cn(
						"title capitalize text-lg sm:text-xl text-background/80",
					)}
				>
					Current {committee} Balance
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
								<>
									{t.txnType === TXN_TYPE.EXPENSE && (
										<div className="flex items-center justify-between px-4 bg-input/50 py-1">
											<span className="text-sm text-secondary-foreground capitalize">
												{"Total Donations"}
											</span>
											<Amount
												amount={normalizeMoney(totalDonations)}
												className="text-base md:text-lg text-secondary-foreground"
												iconClass="text-secondary-foreground size-3"
											/>
										</div>
									)}
									<div className="flex items-center justify-between px-4">
										<span className="text-sm text-background/60 dark:text-muted capitalize font-semibold ">{`${isCultural ? year : !t.donationType && t.isAdditional ? "Additional" : t.isExternal ? "Other External" : t.donationType ? "" : t.txnType === TXN_TYPE.DONATION ? "Initial" : ""} ${t.donationType ? t.donationType : t.isExternal || t.isAdditional ? "" : t.committee} ${t.txnType}s`}</span>
										<Amount
											amount={normalizeMoney(Math.abs(t.totalBalance))}
											className={cn(
												"text-base md:text-lg",
												t.totalBalance < 0
													? "text-destructive"
													: "text-success dark:text-muted/90",
											)}
											iconClass="text-background/70 size-3"
										/>
									</div>
								</>
							))}

							{isCultural && (
								<div className="flex items-center justify-between bg-input/50 px-4 py-1">
									<span className="text-sm text-secondary-foreground capitalize">
										{`${year} ${"Balance"}`}
									</span>
									<Amount
										amount={normalizeMoney(currYearBalance)}
										className="text-base text-secondary-foreground"
										iconClass="text-secondary-foreground size-3"
									/>
								</div>
							)}

							{isCultural &&
								otherYearBalance.map((t) => (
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
					<div className="flex items-center gap-4">
						<TxnButton
							variant={"secondary"}
							committee={committee}
							year={year}
						/>
						<Link
							to="/$committee/transactions"
							params={{ committee }}
							className={cn(
								buttonVariants({ variant: "secondary" }),
								"rounded-full",
							)}
						>
							View Transactions
						</Link>
					</div>
				</CardFooter>
			)}
		</Card>
	);
}
