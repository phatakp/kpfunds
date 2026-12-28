import { format } from "date-fns";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { COMMITTEE } from "#/lib/constants";
import { cn } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import type { Balance } from "#/types/txns";
import { YearSelect } from "@/components/shared/year-select";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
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
import { Amount } from "../shared/amount";
import { BalanceRow } from "./balance-row";

type Props = {
	bal: {
		userId: string;
		name: string;
		flat: string;
		balances: Balance[];
		total: number;
	};
	committee: Committee;
	year: number;
	asOfDate?: string;
};

export function MemberDetails({
	bal,
	committee,
	year: initYear,
	asOfDate,
}: Props) {
	const [year, setYear] = useState(initYear);
	const isCultural = committee === COMMITTEE.CULTURAL;
	const balances = isCultural
		? bal.balances.sort((a, b) =>
				a.year === year ? -1 : a.year && b.year && a.year > b.year ? 0 : 1,
			)
		: bal.balances;

	return (
		<Card className="p-0 rounded-t-none">
			<CardHeader className="pt-4">
				<CardTitle className="title text-lg">{bal.name}</CardTitle>
				<CardDescription>
					<Amount amount={bal.total} containerClass="justify-start" />
				</CardDescription>
				<CardAction>
					<Badge>{bal.flat}</Badge>
				</CardAction>
			</CardHeader>

			<CardContent className="px-0">
				<div className="flex flex-col gap-2 p-4 mb-4">
					{asOfDate ? (
						<div className="text-sm">
							Showing balances as of date:{" "}
							<strong className="pl-4">
								{format(new Date(asOfDate), "PP")}
							</strong>
						</div>
					) : isCultural ? (
						<YearSelect
							value={year.toString()}
							setValue={(v) => setYear(Number(v))}
						/>
					) : null}
				</div>
				<Table className="pb-8">
					<TableHeader>
						<TableRow>
							<TableHead className="w-full truncate">Item</TableHead>
							<TableHead className="text-right w-fit">Amount</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{balances.map((b) => (
							<>
								{((isCultural && b.year === year) ||
									!isCultural ||
									asOfDate) && (
									<BalanceRow
										title={`${!isCultural || asOfDate ? "Initial" : `${year} Annual`} Donations`}
										amount={b.totalInitial}
										className="text-foreground dark:text-muted-foreground"
										amtClass="text-success"
									/>
								)}

								{((isCultural && b.year === year) || !isCultural || asOfDate) &&
									b.totalExternal !== 0 && (
										<BalanceRow
											title={`${!isCultural || asOfDate ? "External" : `${year} External`} Donations`}
											amount={b.totalExternal}
											className="text-foreground dark:text-muted-foreground"
											amtClass="text-success"
										/>
									)}

								{((isCultural && b.year === year) || !isCultural || asOfDate) &&
									b.totalItems !== 0 && (
										<BalanceRow
											title={`${!isCultural || asOfDate ? (isCultural ? "Annadaan" : "Items") : `${year} Annadaan`} Donations`}
											amount={b.totalItems}
											className="text-foreground dark:text-muted-foreground"
											amtClass="text-success"
										/>
									)}

								{((isCultural && b.year === year) || !isCultural || asOfDate) &&
									b.totalAdditional !== 0 && (
										<BalanceRow
											title={`${!isCultural || asOfDate ? "Additional" : `${year} Additional`} Donations`}
											amount={b.totalAdditional}
											className="text-foreground dark:text-muted-foreground"
											amtClass="text-success"
										/>
									)}

								{((isCultural && b.year === year) || !isCultural || asOfDate) &&
									(b.totalExternal !== 0 || b.totalAdditional !== 0) && (
										<BalanceRow
											title={`${!isCultural || asOfDate ? "Total" : `${year} Total`} Donations`}
											amount={b.totalDonations}
											className="text-secondary-foreground bg-input/50 py-1"
											amtClass="text-secondary-foreground font-semibold"
											iconClass="text-secondary-foreground"
										/>
									)}

								{((isCultural && b.year === year) || !isCultural || asOfDate) &&
									b.totalExpenses !== 0 && (
										<BalanceRow
											title={`${!isCultural || asOfDate ? "Total" : `${year} Total`} Expenses`}
											amount={Math.abs(b.totalExpenses)}
											className="text-foreground dark:text-muted-foreground"
											amtClass="text-destructive"
										/>
									)}

								{((isCultural && b.year === year) || !isCultural || asOfDate) &&
									b.totalTransfers !== 0 && (
										<BalanceRow
											title={`${!isCultural || asOfDate ? "Total" : `${year} Total`} Transfers`}
											amount={Math.abs(b.totalTransfers)}
											className="text-foreground dark:text-muted-foreground"
											amtClass={cn(
												b.totalTransfers < 0
													? "text-destructive"
													: "text-success",
											)}
										/>
									)}

								{isCultural && b.year === year && (
									<BalanceRow
										title={`${year} Balance`}
										amount={Math.abs(b.totalBalance)}
										className=" bg-muted text-muted-foreground py-1"
										amtClass={cn(
											b.totalBalance < 0 ? "text-destructive" : "text-success",
										)}
										iconClass="text-muted-foreground"
									/>
								)}

								{isCultural && b.year !== year && (
									<BalanceRow
										title={`${b.year} Balance`}
										amount={Math.abs(b.totalBalance)}
										className=" text-foreground dark:text-muted-foreground"
										amtClass={cn(
											b.totalBalance < 0 ? "text-destructive" : "text-success",
										)}
									/>
								)}
							</>
						))}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}
