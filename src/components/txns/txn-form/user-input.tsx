import { useSelector } from "@tanstack/react-form";
import type z4 from "zod/v4";
import { useGetMemberOptions } from "#/client/actions/users.actions";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFormSchema } from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFormSchema> };
	isDeleting: boolean;
};
export function UserInput({ options, isDeleting }: Props) {
	const form = useTypedAppFormContext({ ...options });
	const committee = useSelector(form.store, (state) => state.values.committee);
	const txnType = useSelector(form.store, (state) => state.values.txnType);

	const { data: memberOptions = [], isLoading: loading2 } =
		useGetMemberOptions(committee);

	return (
		<form.AppField name={"userId"}>
			{(field) => (
				<field.SelectInput
					label={txnType === TXN_TYPE.DONATION ? "Receiver" : "User"}
					entity={txnType === TXN_TYPE.DONATION ? "Receiver" : "User"}
					options={memberOptions}
					isLoading={loading2}
					disabled={isDeleting}
				/>
			)}
		</form.AppField>
	);
}
