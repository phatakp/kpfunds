import { format } from "date-fns";
import { useState } from "react";
import { Amount } from "#/components/shared/amount";
import { Badge } from "#/components/ui/badge";
import { COMMITTEE, TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import type { Committee } from "#/types/enums";
import type { UserBalance } from "#/types/txns";
import { YearSelect } from "@/components/shared/year-select";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

type Props = {
	user: {
		userId: string;
		name?: string;
		flat?: string;
		items?: UserBalance[];
		total: number;
	};
	committee: Committee;
	year: number;
	asOfDate?: string;
};

export function MemberDetails({
	user,
	committee,
	year: initYear,
	asOfDate,
}: Props) {
	const [year, setYear] = useState(initYear);
	const isCultural = committee === COMMITTEE.CULTURAL;

	let currYear = (user.items ?? [])
		.filter((t) => (asOfDate || !isCultural ? t : t.year === year))
		.sort((a, b) => (a.txnType > b.txnType ? 1 : -1));

	if (!isCultural) {
		const grp = Object.groupBy(
			currYear,
			(t) =>
				`${t.userId}_${t.committee}_${t.txnType}_${t.donationType}_${t.isAdditional}_${t.isExternal}`,
		);
		currYear = Object.entries(grp).map(([_, items]) => {
			const item = items?.at(0);
			return {
				userId: item?.userId as string,
				name: item?.name as string,
				flat: item?.flat as string,
				committee: item?.committee as string,
				txnType: item?.txnType as string,
				year: item?.year as number,
				donationType: item?.donationType ?? null,
				isAdditional: !!item?.isAdditional,
				isExternal: !!item?.isExternal,
				totalBalance: items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
			};
		});
	}
	const otherYear = user.items?.filter((t) => t.year !== year);
	const currYearBalance = currYear?.reduce((acc, b) => acc + b.totalBalance, 0);
	const totalDonations = currYear
		.filter((t) => t.txnType === TXN_TYPE.DONATION)
		.reduce((acc, b) => acc + b.totalBalance, 0);

	const total = user.items?.reduce((acc, b) => acc + b.totalBalance, 0);
	const grouped = Object.groupBy(otherYear ?? [], (t) => t.year);
	const otherYearBalance = Object.entries(grouped)
		.map(([key, items]) => ({
			year: key,
			totalBalance: items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
		}))
		.filter((t) => t.totalBalance !== 0);

	return (
		<Card className="p-0 rounded-t-none">
			<CardHeader className="pt-4">
				<CardTitle className="title text-lg">{user.name}</CardTitle>
				<CardAction>
					<Badge>{user.flat}</Badge>
				</CardAction>
			</CardHeader>

			<CardContent className="p-0">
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
				<div className="flex flex-col gap-2">
					{currYear?.map((t) => (
						<>
							{t.txnType === TXN_TYPE.EXPENSE && (
								<div className="flex items-center justify-between px-4 bg-input/50 py-1">
									<span className="text-sm text-secondary-foreground capitalize">
										{`Total ${asOfDate || !isCultural ? "" : year} Donations`}
									</span>
									<Amount
										amount={normalizeMoney(totalDonations)}
										className="text-base  text-secondary-foreground"
										iconClass="text-secondary-foreground size-3"
									/>
								</div>
							)}
							<div className="flex items-center justify-between px-4">
								<span className="text-sm dark:text-muted-foreground capitalize ">{`${!asOfDate && isCultural ? year : !t.donationType && t.isAdditional ? "Additional" : t.isExternal ? "Other External" : t.donationType ? "" : t.txnType === TXN_TYPE.DONATION ? "Initial" : ""} ${t.donationType ? t.donationType : t.isExternal || t.isAdditional ? "" : t.committee} ${t.txnType}s`}</span>
								<Amount
									amount={Math.abs(normalizeMoney(t.totalBalance))}
									className={cn(
										"text-base font-normal",
										t.totalBalance < 0 ? "text-destructive" : "text-success",
									)}
									iconClass="size-3"
								/>
							</div>
						</>
					))}

					{!asOfDate && isCultural && (
						<div className="flex items-center justify-between bg-muted px-4 py-2">
							<span className="text-sm text-muted-foreground capitalize">
								{`${year} Balance`}
							</span>
							<Amount
								amount={normalizeMoney(currYearBalance ?? 0)}
								className="text-base text-muted-foreground"
								iconClass="text-muted-foreground size-3"
							/>
						</div>
					)}

					{!asOfDate &&
						isCultural &&
						otherYearBalance.map((t) => (
							<div
								className="flex items-center justify-between px-4"
								key={`${t.year}`}
							>
								<span className="text-sm capitalize">{`${t.year} Balance`}</span>
								<Amount
									amount={normalizeMoney(t.totalBalance)}
									className="text-base"
									iconClass="size-3"
								/>
							</div>
						))}

					<div className="flex items-center justify-between bg-primary px-4 py-2">
						<span className="font-bold text-primary-foreground capitalize">
							{`Total Balance`}
						</span>
						<Amount
							amount={normalizeMoney(total ?? 0)}
							className="text-lg text-primary-foreground"
							iconClass="text-muted size-3"
						/>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
