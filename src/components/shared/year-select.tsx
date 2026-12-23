import type { Dispatch, SetStateAction } from "react";
import { Route } from "#/routes/__root";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type Props = {
	year: number;
	setYear: Dispatch<SetStateAction<number>>;
};
export function YearSelect({ year, setYear }: Props) {
	const { config } = Route.useRouteContext();
	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));

	return (
		<div className="flex items-center justify-between gap-2">
			<span className="text-sm dark:text-muted-foreground text-foreground">
				Show as of year
			</span>

			<Select value={year.toString()} onValueChange={(v) => setYear(Number(v))}>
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
		</div>
	);
}
