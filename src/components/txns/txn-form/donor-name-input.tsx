import { useSelector } from "@tanstack/react-form";
import {
	useGetFlatsForBuilding,
	useGetResident,
	useGetResidentsForFlat,
} from "#/client/actions/config.actions";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	isDisabled: boolean;
};
export function DonorNameInput({ isDisabled }: Props) {
	const options = useTxnFormContext();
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
							<field.FormSelectInput
								label="Resident Donor"
								entity="Resident (use flat no)"
								options={residentOptions}
								isLoading={isLoading}
								disabled={isDisabled}
								isCreatable
								isSearchable
							/>
						)}
					</form.AppField>

					{!loading1 && !resident && residentId && residentId.length > 2 && (
						<form.AppField name={"donation.flatId"}>
							{(field) => (
								<field.FormSelectInput
									label="Resident Flat"
									entity="Flat"
									options={flatOptions}
									isLoading={loading0}
									disabled={isDisabled}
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
