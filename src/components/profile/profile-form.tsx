import { useUser } from "@clerk/tanstack-react-start";
import { formOptions } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { MailIcon } from "lucide-react";
import { useGetFlatsForBuilding } from "#/client/actions/config.actions";
import { useCreateProfile } from "#/client/actions/users.actions";
import { NewUserSchema } from "#/integrations/zod/user.schema";
import { COMMITTEE } from "#/lib/constants";
import { capitalize, extractMessages } from "#/lib/utils";
import { Route } from "#/routes/__root";
import { useAppForm } from "@/components/ui/form/hooks";

export function ProfileForm() {
	const { config } = Route.useRouteContext();
	const { isLoaded, isSignedIn, user } = useUser();
	const navigate = useNavigate();
	const { mutate: createProfile } = useCreateProfile();
	const { data: flatOptions = [], isLoading } = useGetFlatsForBuilding();

	const options = formOptions({
		defaultValues: {
			id: user?.id as string,
			firstName: capitalize(user?.firstName as string),
			lastName: capitalize(user?.lastName as string),
			email: user?.emailAddresses[0]?.emailAddress as string,
			imageUrl: user?.imageUrl ?? null,
			flatId: "",
		},
	});

	const form = useAppForm({
		...options,
		validators: {
			onChange: NewUserSchema,
		},
		onSubmit: async ({ value, formApi }) => {
			try {
				createProfile({ data: value });
				formApi.reset();
				navigate({
					to: "/$committee/$year",
					params: { committee: COMMITTEE.CULTURAL, year: config.activeYear },
				});
			} catch (err) {
				const message = extractMessages(err);
				formApi.setErrorMap({
					onSubmit: {
						form: message, // Form-level banner error
						fields: {},
					},
				});
			}
		},
	});

	if (!isLoaded || !isSignedIn) return <div>Loading...</div>;
	if (!user) return;

	return (
		<form
			className="flex flex-col gap-7"
			onSubmit={(e) => {
				e.preventDefault();
				form.handleSubmit();
			}}
		>
			<form.AppForm>
				<form.ErrorMap />

				<form.AppField name={"email"}>
					{(field) => (
						<field.FormTextInput
							label={"Email"}
							disabled
							labelClass="bg-card"
							icon={<MailIcon />}
						/>
					)}
				</form.AppField>

				<form.AppField name={"firstName"}>
					{(field) => (
						<field.FormTextInput label={"First Name"} labelClass="bg-card" />
					)}
				</form.AppField>

				<form.AppField name={"lastName"}>
					{(field) => (
						<field.FormTextInput label={"Last Name"} labelClass="bg-card" />
					)}
				</form.AppField>

				<form.AppField name={"flatId"}>
					{(field) => (
						<field.FlatNumberInput
							label={"Flat Number"}
							labelClass="bg-card"
							options={flatOptions}
							isLoading={isLoading}
						/>
					)}
				</form.AppField>

				<form.SubmitButton label="Submit" className="w-full" />
			</form.AppForm>
		</form>
	);
}
