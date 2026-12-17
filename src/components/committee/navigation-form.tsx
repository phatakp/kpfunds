import { formOptions } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import z4 from "zod/v4";
import { TxnSchema } from "#/integrations/zod/txn.schema";
import { COMMITTEE } from "#/lib/constants";
import { capitalize } from "#/lib/utils";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
import { useAppForm } from "@/components/ui/form/hooks";

type Props = {
	committee: Committee;
	year: number;
};
export function NavigationForm({ committee, year }: Props) {
	const { config } = Route.useRouteContext();
	const navigate = useNavigate();

	const options = formOptions({
		defaultValues: {
			committee,
			year,
		},
	});

	const form = useAppForm({
		...options,
		validators: {
			onChange: TxnSchema.pick({ committee: true }).extend({
				year: z4.coerce.number<number>(),
			}),
		},
		onSubmit: async () => {},
	});

	const committees = Object.values(COMMITTEE).map((c) => ({
		label: capitalize(c),
		value: c,
	}));
	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() })); // Only show years from 2025 onwards till active year

	return (
		<form
			className="flex flex-col gap-7 w-full bg-background"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<form.AppForm>
				<form.ErrorMap />

				<div className="flex flex-col gap-6 sm:flex-row sm:justify-center sm:items-center sm:w-fit sm:mx-auto">
					<form.AppField
						name={"committee"}
						listeners={{
							onChange: ({ value }) =>
								navigate({
									to: ".",
									params: (old) => ({ ...old, committee: value }),
								}),
						}}
					>
						{(field) => (
							<field.SelectInput
								label={"Showing for Committee"}
								entity="Committee"
								labelClass="bg-background"
								className="sm:w-fit"
								options={committees}
							/>
						)}
					</form.AppField>
					<form.AppField
						name={"year"}
						listeners={{
							onChange: ({ value }) =>
								navigate({
									to: ".",
									params: (old) => ({ ...old, year: Number(value) }),
								}),
						}}
					>
						{(field) => (
							<field.SelectInput
								label={"Showing for Year"}
								entity="Year"
								labelClass="bg-background"
								className="sm:w-fit"
								options={years}
								value={year.toString()}
							/>
						)}
					</form.AppField>
				</div>
			</form.AppForm>
		</form>
	);
}
