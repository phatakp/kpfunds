import { Link } from "@tanstack/react-router";
import type z4 from "zod/v4";
import { buttonVariants } from "#/components/ui/button";
import { ButtonGroup } from "#/components/ui/button-group";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import { TXN_TYPE } from "#/lib/constants";
import { cn } from "#/lib/utils";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFilterSchema> };
};
export function TxnTypeFilter({ options }: Props) {
	const form = useTypedAppFormContext({ ...options });

	return (
		<form.AppField
			name={"txnType"}
			listeners={{
				onChange: () => {
					form.setFieldValue("donationType", undefined);
					form.setFieldValue("donationItemId", undefined);
					form.setFieldValue("query", undefined);
					form.setFieldValue("userId", undefined);
					form.setFieldValue("building", undefined);
					form.setFieldValue("page", 1);
					form.setFieldValue("mine", false);
				},
			}}
		>
			{(field) => (
				<div className="grid gap-1">
					<span className="text-sm">Transaction Type</span>
					<ButtonGroup>
						{Object.values(TXN_TYPE).map((t) => (
							<Link
								to="."
								params={(old) => ({ ...old, txnType: `${t}s` })}
								key={t}
								className={cn(
									buttonVariants({
										variant: field.state.value === t ? "default" : "outline",
										size: "sm",
									}),
									"capitalize",
								)}
							>
								{t}
							</Link>
						))}
					</ButtonGroup>
				</div>
			)}
		</form.AppField>
	);
}
