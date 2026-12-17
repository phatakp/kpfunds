import { CheckIcon } from "lucide-react";
import type z4 from "zod/v4";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFormSchema } from "#/integrations/zod/txn.schema";
import { Button } from "@/components/ui/button";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFormSchema> };
	isEditing: boolean;
	isDeleting: boolean;
};
export function IsExternalInput({ options, isEditing, isDeleting }: Props) {
	const form = useTypedAppFormContext({ ...options });

	return (
		<form.AppField
			name={"donation.isExternal"}
			listeners={{
				onChange: () => {
					form.setFieldValue("description", undefined);
					form.setFieldValue("donation.donorName", undefined);
					form.setFieldValue("donation.building", undefined);
					form.setFieldValue("donation.flat", undefined);
				},
			}}
		>
			{(field) => (
				<div className="flex items-center gap-2">
					<Button
						type="button"
						variant={field.state.value ? "default" : "outline"}
						size={"icon-sm"}
						onClick={() => field.setValue((p) => !p)}
						disabled={isEditing || isDeleting}
					>
						{field.state.value && <CheckIcon />}
					</Button>
					<span className="text-sm">External donation? Not from resident</span>
				</div>
			)}
		</form.AppField>
	);
}
