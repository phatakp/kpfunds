import { useSelector } from "@tanstack/react-form";
import type z4 from "zod/v4";
import { useGetFlatsForBuilding } from "#/client/actions/config.actions";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFormSchema } from "#/integrations/zod/txn.schema";
import { BUILDING } from "#/lib/constants";
import { getEnumOptions } from "#/lib/utils";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFormSchema> };
	isEditing: boolean;
	isDeleting: boolean;
};
export function FlatInput({ options, isDeleting }: Props) {
	const form = useTypedAppFormContext({ ...options });
	const buildingOptions = getEnumOptions(BUILDING);
	const building = useSelector(
		form.store,
		(state) => state.values.donation?.building,
	);
	const { data: flatOptions = [], isLoading } =
		useGetFlatsForBuilding(building);

	return (
		<div className="grid grid-cols-2 gap-4 w-full">
			<form.AppField
				name={"donation.building"}
				listeners={{
					onChange: () => {
						form.setFieldValue("donation.donorName", undefined);
					},
				}}
			>
				{(field) => (
					<field.FormSelectInput
						label="Donor Building"
						entity="Building"
						options={buildingOptions}
						disabled={isDeleting}
					/>
				)}
			</form.AppField>

			<form.AppField
				name={"donation.flat"}
				listeners={{
					onChange: () => {
						form.setFieldValue("donation.donorName", undefined);
					},
				}}
			>
				{(field) => (
					<field.FormSelectInput
						label="Donor Flat"
						entity="Flat"
						options={flatOptions}
						isLoading={isLoading}
						disabled={isDeleting}
					/>
				)}
			</form.AppField>
		</div>
	);
}
