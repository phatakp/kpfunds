import { useUpdateConfig } from "#/client/actions/config.actions";
import { ConfigSchema } from "#/integrations/zod/config.schema";
import { Route } from "#/routes/__root";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { useAppForm } from "../ui/form/hooks";

export function ConfigForm() {
	const { config } = Route.useRouteContext();
	const { mutate } = useUpdateConfig();

	const form = useAppForm({
		defaultValues: config,
		validators: {
			onChange: ConfigSchema,
		},
		onSubmit: async ({ value }) => {
			mutate({ data: value });
		},
	});

	return (
		<Card>
			<CardHeader>
				<CardTitle>Update Config</CardTitle>
			</CardHeader>
			<CardContent>
				<form
					className="flex flex-col gap-7"
					onSubmit={(e) => {
						e.preventDefault();
						form.handleSubmit();
					}}
				>
					<form.AppForm>
						<div className="flex flex-col gap-6">
							<form.AppField name={"activeYear"}>
								{(field) => (
									<field.FormTextInput
										label={"Current Active Year"}
										type="number"
									/>
								)}
							</form.AppField>

							<form.AppField name={"isAnnadaanActive"}>
								{(field) => (
									<field.BooleanInput
										label="Activate Annadaan for current year"
										description={"Items cannot be booked until active"}
										descClass="text-xs"
									/>
								)}
							</form.AppField>

							<form.SubmitButton label="Submit" className="w-full" />
						</div>
					</form.AppForm>
				</form>
			</CardContent>
		</Card>
	);
}
