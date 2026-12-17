import { useSelector } from "@tanstack/react-form";
import type z4 from "zod/v4";
import {
	useGetResidentsForFlat,
	useInsertResident,
} from "#/client/actions/config.actions";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFormSchema } from "#/integrations/zod/txn.schema";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFormSchema> };
	isEditing: boolean;
	isDeleting: boolean;
};
export function DonorNameInput({ options, isEditing, isDeleting }: Props) {
	const form = useTypedAppFormContext({ ...options });

	const building = useSelector(
		form.store,
		(state) => state.values.donation?.building,
	);
	const flat = useSelector(form.store, (state) => state.values.donation?.flat);

	const { data: residentOptions = [], isLoading } = useGetResidentsForFlat(
		building,
		flat,
	);

	const { mutateAsync: createResident } = useInsertResident();

	return (
		<form.AppField name={"donation.donorName"}>
			{(field) => (
				<field.SelectInput
					label="Donor Name"
					entity="Resident"
					options={residentOptions}
					isLoading={isLoading}
					disabled={isDeleting}
					isCreatable
					onCreate={async () => {
						await createResident({
							data: {
								name: field.state.value as string,
								flatId: `${building}-${flat}`,
							},
						});
					}}
				/>
			)}
		</form.AppField>
	);
}
