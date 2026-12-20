import { formOptions } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import z4 from "zod/v4";
import { Route } from "#/routes/__root";
import type { Committee } from "#/types/enums";
import { useAppForm } from "@/components/ui/form/hooks";

type Props = {
	committee: Committee;
	year: number;
};
export function NavigationForm({ year }: Props) {
	const { config } = Route.useRouteContext();
	const navigate = useNavigate();

	const options = formOptions({
		defaultValues: {
			year,
		},
	});

	const form = useAppForm({
		...options,
		validators: {
			onChange: z4.object({
				year: z4.coerce.number<number>(),
			}),
		},
		onSubmit: async () => {},
	});

	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() })); // Only show years from 2025 onwards till active year

	return (
		<form
			className="flex flex-col gap-7 w-fit bg-background"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<form.AppForm>
				<form.ErrorMap />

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
							options={years}
							value={year.toString()}
							className="w-40"
							hideClear
						/>
					)}
				</form.AppField>
			</form.AppForm>
		</form>
	);
}
