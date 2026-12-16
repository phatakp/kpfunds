import { CheckIcon } from "lucide-react";
import type z4 from "zod/v4";
import { Button } from "#/components/ui/button";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFilterSchema> };
};
export function MineFilter({ options }: Props) {
	const form = useTypedAppFormContext({ ...options });

	return (
		<form.AppField
			name={"mine"}
			listeners={{
				onChange: () => {
					form.setFieldValue("userId", undefined);
				},
			}}
		>
			{(field) => (
				<div className="flex items-center gap-2">
					<Button
						variant={"outline"}
						size={"icon"}
						onClick={() => field.setValue((p) => !p)}
					>
						{field.state.value && <CheckIcon />}
					</Button>
					<span className="text-sm">Show my transactions only</span>
				</div>
			)}
		</form.AppField>
	);
}
