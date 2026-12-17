import type z4 from "zod/v4";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import { Route } from "#/routes/__root";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFilterSchema> };
};
export function YearFilter({ options }: Props) {
	const form = useTypedAppFormContext({ ...options });
	const { config } = Route.useRouteContext();
	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));

	return (
		<form.AppField name={"year"}>
			{(field) => (
				<div className="grid gap-1 w-full md:w-fit">
					<span className="text-sm">{`Filter by Year`}</span>
					<field.SelectInput label={``} options={years} entity="Year" />
				</div>
			)}
		</form.AppField>
	);
}
