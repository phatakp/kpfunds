import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { useBuildingTotals } from "#/client/actions/txn.actions";
import { COMMITTEE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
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
	const isCultural = committee === COMMITTEE.CULTURAL;
	const years = [`${config.activeYear}`, `${config.activeYear - 1}`];
	const { data: totals = [], isPending } = useBuildingTotals(committee);
	let stats: PivotedRow[] = [];
	if (isCultural) {
		const grp = Object.groupBy(totals, (i) => `${i.building}_${i.year}`);
		stats = Object.entries(grp).map(([key, values]) => ({
			building: key.split("_")[0],
			year: key.split("_")[1],
			total: values?.reduce((acc, b) => acc + b.total, 0) ?? 0,
		}));
	} else {
		const grp = Object.groupBy(
			totals,
			(i) => `${i.building}_${i.isAdditional}`,
		);
		stats = Object.entries(grp).map(([key, values]) => ({
			building: key.split("_")[0],
			title: ["true", "1"].includes(key.split("_")[1])
				? "Additional"
				: "Initial",
			total: values?.reduce((acc, b) => acc + b.total, 0) ?? 0,
		}));
	}

	type PivotedRow = { building: string } & Record<string, string | number>;
	type TChartConfig = { label: string; color: string };

	const data = Object.values(
		stats.reduce<Record<string, PivotedRow>>(
			(acc, { building, year, title, total }) => {
				acc[building as string] ??= {
					building: building as string,
					[isCultural ? years[0] : "Additional"]: 0,
					[isCultural ? years[1] : "Initial"]: 0,
				};
				if (isCultural && years.includes(year.toString())) {
					acc[building as string][`${year}`] = normalizeMoney(total as number);
				}
				if (!isCultural) {
					acc[building as string][title] = normalizeMoney(total as number);
				}
				return acc;
			},
			{},
		),
	);
	const chartData = data.map((d) => ({ ...d }));
	const keys = isCultural ? years.map(String) : ["Additional", "Initial"];
	const chartConfig = keys.reduce<Record<string, TChartConfig>>((acc, k, i) => {
		acc[k] ??= { label: "", color: "" };
		acc[k].label = k;
		acc[k].color = `var(--chart-${i * 3 + 1})`;
		return acc;
	}, {}) satisfies ChartConfig;

	const totalKeys = keys.map((k) => ({
		[k]: chartData.reduce((acc, b) => acc + (b[k] as number), 0),
	}));

	const totalRows = [
		...chartData,
		{
			building: "Total",
			...totalKeys.reduce((acc, b) => ({ ...acc, ...b }), {}),
		},
	];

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
					{totalRows.map((d, i) => (
						<div
							key={d.building}
							className={cn(
								"grid items-center grid-cols-3 gap-4 text-sm w-full px-4 border-b pb-2",
								i === totalRows.length - 1 &&
									"bg-secondary text-secondary-foreground text-base pt-2",
							)}
						>
							<span>{d.building}</span>
							{keys.map((k) => (
								<Amount
									key={k}
									amount={Number(d[`${k}`])}
									className={cn(
										"text-sm md:text-base font-normal",
										i === totalRows.length - 1 &&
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
