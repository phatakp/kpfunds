import type z4 from "zod/v4";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import type { SelectOption } from "#/types/common";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFilterSchema> };
	memberOptions: SelectOption[];
};
export function UserFilter({ options, memberOptions }: Props) {
	const form = useTypedAppFormContext({ ...options });

	return (
		<form.AppField name={"userId"}>
			{(field) => (
				<div className="grid gap-1 w-full md:w-fit">
					<span className="text-sm">{`Filter by User`}</span>
					<field.SelectInput
						label={``}
						entity="User"
						options={memberOptions}
						className="sm:min-w-75"
					/>
				</div>
			)}
		</form.AppField>
	);
}
