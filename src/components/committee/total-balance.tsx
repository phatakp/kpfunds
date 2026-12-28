import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useCommitteeTotals } from "#/client/actions/txn.actions";
import { useJoinMember } from "#/client/actions/users.actions";
import { Amount } from "#/components/shared/amount";
import { COMMITTEE } from "#/lib/constants";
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
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { BalanceRow } from "./balance-row";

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
	const { mutate: becomeMember } = useJoinMember();
	const { data: totals = [], isLoading } = useCommitteeTotals(committee);
	const currTotal = totals.reduce((acc, b) => acc + b.totalBalance, 0);

	if (isLoading) return <BalanceCardLoader />;

	console.log(totals);

	return (
		<Card className={cn("w-full card-bg", !hideDetails && "inverted")}>
			<CardHeader>
				<CardDescription
					className={cn(
						"title capitalize text-lg sm:text-xl dark:text-background/80",
					)}
				>
					Current {committee} Balance
				</CardDescription>
				<CardTitle>
					<Amount
						amount={normalizeMoney(currTotal)}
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
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead className="w-full truncate text-background/80 text-base font-semibold">
										Item
									</TableHead>
									<TableHead className="text-right w-fit text-background/80 text-base font-semibold">
										Amount
									</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{totals.map((bal) => (
									<>
										{((isCultural && bal.year === year) || !isCultural) && (
											<BalanceRow
												title={`${!isCultural ? "Initial" : `${year} Annual`} Donations`}
												amount={bal.totalInitial}
												className="text-background dark:text-primary-foreground"
												amtClass="text-success dark:text-green-900 font-semibold"
												iconClass="dark:text-primary-foreground"
											/>
										)}

										{((isCultural && bal.year === year) || !isCultural) &&
											bal.totalExternal !== 0 && (
												<BalanceRow
													title={`${!isCultural ? "External" : `${year} External`} Donations`}
													amount={bal.totalExternal}
													className="text-background dark:text-primary-foreground"
													amtClass="text-success dark:text-green-900 font-semibold"
													iconClass="dark:text-primary-foreground"
												/>
											)}

										{((isCultural && bal.year === year) || !isCultural) &&
											bal.totalItems !== 0 && (
												<BalanceRow
													title={`${!isCultural ? "Items" : `${year} Annadaan`} Donations`}
													amount={bal.totalItems}
													className="text-background dark:text-primary-foreground"
													amtClass="text-success dark:text-green-900 font-semibold"
													iconClass="dark:text-primary-foreground"
												/>
											)}

										{((isCultural && bal.year === year) || !isCultural) &&
											bal.totalAdditional !== 0 && (
												<BalanceRow
													title={`${!isCultural ? "Additional" : `${year} Additional`} Donations`}
													amount={bal.totalAdditional}
													className="text-background dark:text-primary-foreground"
													amtClass="text-success dark:text-green-900 font-semibold"
													iconClass="dark:text-primary-foreground"
												/>
											)}

										{((isCultural && bal.year === year) || !isCultural) &&
											(bal.totalAdditional !== 0 ||
												bal.totalExternal !== 0) && (
												<BalanceRow
													title={`${!isCultural ? "Total" : `${year} Total`} Donations`}
													amount={bal.totalDonations}
													className="text-secondary-foreground bg-input/50 py-1"
													amtClass="text-secondary-foreground font-semibold"
													iconClass="text-secondary-foreground"
												/>
											)}

										{((isCultural && bal.year === year) || !isCultural) &&
											bal.totalExpenses !== 0 && (
												<BalanceRow
													title={`${!isCultural ? "Total" : `${year} Total`} Expenses`}
													amount={Math.abs(bal.totalExpenses)}
													className="text-background dark:text-primary-foreground"
													amtClass="text-destructive font-semibold"
													iconClass="dark:text-primary-foreground"
												/>
											)}

										{((isCultural && bal.year === year) || !isCultural) &&
											bal.totalTransfers !== 0 && (
												<BalanceRow
													title={`${!isCultural ? "Total" : `${year} Total`} Transfers`}
													amount={Math.abs(bal.totalTransfers)}
													className="text-background dark:text-primary-foreground "
													amtClass={cn(
														"font-semibold",
														bal.totalBalance < 0
															? "text-destructive"
															: "text-success dark:text-green-900",
													)}
													iconClass="dark:text-primary-foreground"
												/>
											)}

										{isCultural && bal.year === year && (
											<BalanceRow
												title={`${year} Balance`}
												amount={Math.abs(bal.totalBalance)}
												className="bg-muted text-muted-background py-1"
												amtClass={cn(
													"font-semibold",
													bal.totalBalance < 0
														? "text-destructive"
														: "text-success",
												)}
												iconClass="text-muted-foreground"
											/>
										)}

										{isCultural &&
											bal.year !== year &&
											bal.totalBalance !== 0 && (
												<BalanceRow
													title={`${bal.year} Balance`}
													amount={Math.abs(bal.totalBalance)}
													className=" text-background dark:text-primary-foreground"
													amtClass={cn(
														"font-semibold",
														bal.totalBalance < 0
															? "text-destructive"
															: "text-success dark:text-green-900",
													)}
													iconClass="dark:text-primary-foreground"
												/>
											)}
									</>
								))}
							</TableBody>
						</Table>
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
