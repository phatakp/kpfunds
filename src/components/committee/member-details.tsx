import { useState } from "react";
import { Amount } from "#/components/shared/amount";
import { Badge } from "#/components/ui/badge";
import { cn, normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { UserBalance } from "#/types/txns";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../ui/card";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";

type Props = {
	user: {
		userId: string;
		name?: string;
		flat?: string;
		items?: UserBalance[];
		total: number;
	};
	year: number;
};

export function MemberDetails({ user, year: initYear }: Props) {
	const { config } = Route.useRouteContext();
	const [year, setYear] = useState(initYear);
	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));

	const currYear = user.items
		?.filter((t) => t.year === year)
		.sort((a, b) => (a.txnType > b.txnType ? 1 : -1));
	const otherYear = user.items?.filter((t) => t.year !== year);
	const currYearBalance = currYear?.reduce((acc, b) => acc + b.totalBalance, 0);

	const total = user.items?.reduce((acc, b) => acc + b.totalBalance, 0);
	const grouped = Object.groupBy(otherYear ?? [], (t) => t.year);
	const otherYearBalance = Object.entries(grouped)
		.map(([key, items]) => ({
			year: key,
			totalBalance: items?.reduce((acc, b) => acc + b.totalBalance, 0) ?? 0,
		}))
		.filter((t) => t.totalBalance !== 0);

	return (
		<Card className="p-0">
			<CardHeader className="pt-4">
				<CardTitle className="title text-lg">{user.name}</CardTitle>
				<CardAction>
					<Badge>{user.flat}</Badge>
				</CardAction>

				<CardDescription className="flex items-center gap-2">
					<span className="text-sm dark:text-muted-foreground text-foreground">
						Year
					</span>

					<Select
						value={year.toString()}
						onValueChange={(v) => setYear(Number(v))}
					>
						<SelectTrigger className="w-fit">
							<SelectValue placeholder="Year" />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								{years.map((y) => (
									<SelectItem key={y.value} value={y.value}>
										{y.label}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</CardDescription>
			</CardHeader>

			<CardContent className="p-0">
				<div className="flex flex-col gap-2">
					{currYear?.map((t) => (
						<div
							className="flex items-center justify-between px-4"
							key={`${t.txnType}-${t.donationType}`}
						>
							<span className="text-sm dark:text-muted-foreground capitalize ">{`${year} ${t.donationType ?? t.committee} ${t.txnType}s`}</span>
							<Amount
								amount={Math.abs(normalizeMoney(t.totalBalance))}
								className={cn(
									"text-base font-normal",
									t.totalBalance < 0 ? "text-destructive" : "text-success",
								)}
								iconClass="size-3"
							/>
						</div>
					))}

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

					{otherYearBalance.map((t) => (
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
