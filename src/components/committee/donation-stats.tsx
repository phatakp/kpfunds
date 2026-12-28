import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { useBuildingTotals } from "#/client/actions/txn.actions";
import { COMMITTEE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
import type { Balance } from "#/types/txns";
import { Amount } from "@/components/shared/amount";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

type Props = {
	committee: Committee;
	year: number;
};

type PivotedRow = { building: string } & Record<string, number | string>;
type TChartConfig = { label: string; color: string };

export function DonationStats({ committee }: Props) {
	const { config } = Route.useRouteContext();
	const isCultural = committee === COMMITTEE.CULTURAL;
	const years = [config.activeYear, config.activeYear - 1];
	const { data: totals = [], isLoading } = useBuildingTotals(committee);

	let chartData: PivotedRow[] = totals
		.map((t) => ({
			building: t.building as unknown as string,
			["Additional"]: normalizeMoney(t.totalAdditional),
			["Initial"]: normalizeMoney(t.totalInitial),
		}))
		.sort((a, b) => (a.building > b.building ? 1 : -1));

	if (isCultural) {
		const grouped = Object.groupBy(
			totals.filter((t) => years.includes(t.year as unknown as number)),
			(t) => `${t.building}`,
		);
		chartData = Object.entries(grouped)
			.map(([key, items]) => {
				const item0 = (items as Balance[]).find((i) => i.year === years[0]);
				const item1 = (items as Balance[]).find((i) => i.year === years[1]);
				return {
					building: key,
					[years[0]]: item0 ? normalizeMoney(item0.totalInitial) : 0,
					[years[1]]: item1 ? normalizeMoney(item1.totalInitial) : 0,
				};
			})
			.sort((a, b) => (a.building > b.building ? 1 : -1));
	}

	const keys = isCultural ? years.map(String) : ["Additional", "Initial"];
	const chartConfig = keys.reduce<Record<string, TChartConfig>>((acc, k, i) => {
		acc[k] ??= { label: "", color: "" };
		acc[k].label = k;
		acc[k].color = `var(--chart-${i * 3 + 1})`;
		return acc;
	}, {}) satisfies ChartConfig;

	const totalList = isCultural
		? chartData.concat({
				building: "Total",
				[years[0]]: normalizeMoney(
					totals
						.filter((t) => t.year === years[0])
						.reduce((acc, b) => acc + b.totalInitial, 0),
				),
				[years[1]]: normalizeMoney(
					totals
						.filter((t) => t.year === years[1])
						.reduce((acc, b) => acc + b.totalInitial, 0),
				),
			})
		: chartData.concat({
				building: "Total",
				["Additional"]: normalizeMoney(
					totals.reduce((acc, b) => acc + b.totalAdditional, 0),
				),
				["Initial"]: normalizeMoney(
					totals.reduce((acc, b) => acc + b.totalInitial, 0),
				),
			});

	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle className="title text-xl">Donation Stats</CardTitle>
				<CardDescription>
					{isCultural
						? "Annual Donations (Last 2 years)"
						: "All time donations"}
				</CardDescription>
			</CardHeader>
			<CardContent>
				{isLoading ? (
					<p className="text-sm text-muted-foreground">
						Loading donation stats...
					</p>
				) : (
					<ChartContainer config={chartConfig}>
						<BarChart accessibilityLayer data={chartData}>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey="building"
								tickLine={false}
								tickMargin={10}
								axisLine={false}
								tickFormatter={(value) => value}
							/>
							<ChartTooltip
								cursor={false}
								content={<ChartTooltipContent indicator="dashed" />}
							/>
							<ChartLegend content={<ChartLegendContent />} />
							{keys.map((k, i) => (
								<Bar
									key={k}
									dataKey={k}
									fill={`var(--chart-${i + 2})`}
									radius={4}
								/>
							))}
						</BarChart>
					</ChartContainer>
				)}
			</CardContent>
			<CardFooter className="p-0">
				<div className="flex flex-col gap-2 w-full">
					<div className="grid items-center grid-cols-3 gap-4 text-sm w-full bg-muted px-4 py-2 text-muted-foreground">
						<span>Building</span>
						{keys.map((k) => (
							<span className="text-right" key={k}>
								{k}
							</span>
						))}
					</div>
					{totalList.map((d, i) => (
						<div
							key={d.building}
							className={cn(
								"grid items-center grid-cols-3 gap-4 text-sm w-full px-4 border-b pb-2",
								i === totalList.length - 1 &&
									"bg-secondary text-secondary-foreground text-base pt-2 -mt-2",
							)}
						>
							<span>{d.building}</span>
							{keys.map((k) => (
								<Amount
									key={k}
									amount={Number(d[`${k}`])}
									className={cn(
										"text-sm md:text-base font-normal",
										i === totalList.length - 1 &&
											"text-base md:text-lg font-semibold",
									)}
									iconClass="size-3"
								/>
							))}
						</div>
					))}
				</div>
			</CardFooter>
		</Card>
	);
}
