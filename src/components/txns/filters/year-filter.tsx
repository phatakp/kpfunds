import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { cn } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { useTxnFilterFormContext } from "./txn-filter-context";

type Props = {
	className?: string;
};
export function YearFilter({ className }: Props) {
	const options = useTxnFilterFormContext();
	const form = useTypedAppFormContext({ ...options });
	const { config } = Route.useRouteContext();
	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));

	return (
		<form.AppField name={"year"}>
			{(field) => (
				<div className={cn("flex items-center gap-4 w-full px-2", className)}>
					<span className="text-sm whitespace-nowrap text-muted-foreground">{`Showing for Year`}</span>
					<field.SelectInput
						label={``}
						options={years}
						entity="Year"
						className="w-fit"
					/>
				</div>
			)}
		</form.AppField>
	);
}
