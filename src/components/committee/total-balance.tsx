import { ArrowRight } from "lucide-react";
import { useCommitteeTotals } from "#/client/actions/txn.actions";
import { useJoinMember } from "#/client/actions/users.actions";
import { Amount } from "#/components/shared/amount";
import { normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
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
};
export function TotalBalance({
	committee,
	year,
	isMember,
	isActiveMember,
}: Props) {
	const { auth } = Route.useRouteContext();
	const { data: totals = [] } = useCommitteeTotals(committee);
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

	return (
		<Card className="w-full inverted">
			<CardHeader>
				<CardDescription className="text-background/70 font-bold text-base">
					Current Committee Balance
				</CardDescription>
				<CardTitle>
					<Amount
						amount={normalizeMoney(total)}
						containerClass="justify-start"
						className="text-background"
						iconClass="text-background/70"
						animate
					/>
				</CardTitle>
			</CardHeader>
			<CardContent className="p-0">
				{isActiveMember && (
					<div className="flex flex-col gap-2">
						{currYear.map((t) => (
							<div
								className="flex items-center justify-between px-4"
								key={`${t.txnType}-${t.donationType}`}
							>
								<span className="text-sm text-background capitalize ">{`${t.donationType ?? t.committee} ${t.txnType}s`}</span>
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
						<Badge variant={"destructive"}>Membership Awaiting Approval</Badge>
					)}
				</div>
			</CardContent>
			{isActiveMember && (
				<CardFooter>
					<div className="flex items-center justify-around gap-4">
						<TxnButton variant={"success"} size={"sm"}>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="lucide lucide-credit-card-plus preview-icon"
							>
								<path d="M22 11.354V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8.536" />
								<path d="M22 10H2" />
								<path d="M6 14h2" />
								<path d="M16 17h6" />
								<path d="M19 14v6" />
							</svg>
							<span className="hidden sm:inline-flex text-sm">
								New Donation
							</span>
						</TxnButton>
						<TxnButton variant={"destructive"} size={"sm"}>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="lucide lucide-credit-card-minus preview-icon"
							>
								<path d="M22 13V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8.536" />
								<path d="M22 10H2" />
								<path d="M6 14h2" />
								<path d="M16 17h6" />
							</svg>
							<span className="hidden sm:inline-flex text-sm">New Expense</span>
						</TxnButton>
						<TxnButton variant={"outline"} size={"sm"}>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
								className="lucide lucide-rotate-ccw-key preview-icon"
							>
								<path d="M12 7v6" />
								<path d="M12 9h2" />
								<path d="M3 12a9 9 0 1 0 9-9 9.74 9.74 0 0 0-6.74 2.74L3 8" />
								<path d="M3 3v5h5" />
								<circle cx="12" cy="15" r="2" />
							</svg>
							<span className="hidden sm:inline-flex text-sm">
								New Transfer
							</span>
						</TxnButton>
					</div>
				</CardFooter>
			)}
		</Card>
	);
}
