import { Route } from "#/routes/__root";
import { SelectInput } from "@/components/ui/inputs/select-input";

type Props = {
	value: string | undefined;
	setValue: (v: string | undefined) => void;
};

export function YearSelect({ value, setValue }: Props) {
	const { config } = Route.useRouteContext();
	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));

	return (
		<div className="flex items-center justify-between gap-2">
			<span className="text-sm dark:text-muted-foreground text-foreground">
				Show as of year
			</span>

			<SelectInput
				value={value}
				setValue={setValue}
				entity=""
				options={years}
				className="w-fit"
				hideClear
			/>

			{/* <Select value={year.toString()} onValueChange={(v) => setYear(Number(v))}>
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
			</Select> */}
		</div>
	);
}
