import { useSelector } from "@tanstack/react-form";
import type z4 from "zod/v4";
import {
	useGetFlatsForBuilding,
	useGetResident,
	useGetResidentsForFlat,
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

	const residentId = useSelector(
		form.store,
		(state) => state.values.donation?.residentId,
	);

	const { data: flatOptions = [], isLoading: loading0 } =
		useGetFlatsForBuilding();
	const { data: residentOptions = [], isLoading } = useGetResidentsForFlat();

	const { data: resident = null, isLoading: loading1 } = useGetResident(
		residentId ?? "",
	);

	return (
		<form.Subscribe
			selector={(state) => ({
				residentId: state.values.donation?.residentId,
			})}
		>
			{({ residentId }) => (
				<div className="flex flex-col gap-6">
					<form.AppField name={"donation.residentId"}>
						{(field) => (
							<field.SelectInput
								label="Resident Donor"
								entity="Resident (use flat no)"
								options={residentOptions}
								isLoading={isLoading}
								disabled={isDeleting}
								isCreatable
								isSearchable
							/>
						)}
					</form.AppField>

					{!loading1 && !resident && residentId && residentId.length > 2 && (
						<form.AppField name={"donation.flatId"}>
							{(field) => (
								<field.SelectInput
									label="Resident Flat"
									entity="Flat"
									options={flatOptions}
									isLoading={loading0}
									disabled={isDeleting}
									isSearchable
								/>
							)}
						</form.AppField>
					)}
				</div>
			)}
		</form.Subscribe>
	);
}
