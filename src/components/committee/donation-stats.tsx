import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { useBuildingTotals } from "#/client/actions/txn.actions";
import { normalizeMoney } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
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

export function DonationStats({ committee }: Props) {
	const { config } = Route.useRouteContext();
	const years = [config.activeYear, config.activeYear - 1];
	const { data: totals = [], isPending } = useBuildingTotals(committee);
	type PivotedRow = { building: string } & Record<string, number | string>;
	type TChartConfig = { label: string; color: string };

	const data = Object.values(
		totals.reduce<Record<string, PivotedRow>>(
			(acc, { building, year, total }) => {
				acc[building as string] ??= {
					building: building as string,
					[years[0]]: 0,
					[years[1]]: 0,
				};
				if (years.includes(year)) {
					acc[building as string][year] = normalizeMoney(total);
				}
				return acc;
			},
			{},
		),
	);
	const chartData = data.map((d) => ({ ...d }));
	const keys = years.map(String);
	const chartConfig = keys.reduce<Record<string, TChartConfig>>((acc, k, i) => {
		acc[k] ??= { label: "", color: "" };
		acc[k].label = k;
		acc[k].color = `var(--chart-${i * 3 + 1})`;
		return acc;
	}, {}) satisfies ChartConfig;

	return (
		<Card className="w-full">
			<CardHeader>
				<CardTitle className="title text-xl">Donation Stats</CardTitle>
				<CardDescription>Last 2 years</CardDescription>
			</CardHeader>
			<CardContent>
				{isPending ? (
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
					{chartData.map((d) => (
						<div
							key={d.building}
							className="grid items-center grid-cols-3 gap-4 text-sm w-full px-4 border-b pb-2"
						>
							<span>{d.building}</span>
							{keys.map((k) => (
								<Amount
									key={k}
									amount={Number(d[`${k}`])}
									className="text-sm md:text-base font-normal"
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
