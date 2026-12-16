import { CheckIcon } from "lucide-react";
import type z4 from "zod/v4";
import { Button } from "#/components/ui/button";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import { COMMITTEE, DONATION_TYPE } from "#/lib/constants";
import type { Committee } from "#/types/enums";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFilterSchema> };
	committee: Committee;
};
export function DonationTypeFilter({ options, committee }: Props) {
	const form = useTypedAppFormContext({ ...options });

	return (
		<form.AppField name={"donationType"}>
			{(field) => (
				<div className="flex items-center gap-2">
					<Button
						variant={"outline"}
						size={"icon"}
						onClick={() =>
							field.setValue((p) =>
								!p
									? committee === COMMITTEE.CULTURAL
										? DONATION_TYPE.ANNADAAN
										: DONATION_TYPE.ITEMS
									: undefined,
							)
						}
					>
						{field.state.value && <CheckIcon />}
					</Button>
					<span className="text-sm">
						Show {committee === COMMITTEE.CULTURAL ? "Annadaan" : "Temple Item"}{" "}
						donations only
					</span>
				</div>
			)}
		</form.AppField>
	);
}
