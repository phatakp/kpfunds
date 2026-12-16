import type z4 from "zod/v4";
import { Button } from "#/components/ui/button";
import { ButtonGroup } from "#/components/ui/button-group";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import { BUILDING } from "#/lib/constants";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFilterSchema> };
};
export function BuildingFilter({ options }: Props) {
	const form = useTypedAppFormContext({ ...options });

	return (
		<form.AppField name={"building"}>
			{(field) => (
				<div className="grid gap-1">
					<span className="text-sm">Building</span>
					<ButtonGroup>
						{Object.values(BUILDING).map((t) => (
							<Button
								key={t}
								className="capitalize"
								variant={field.state.value === t ? "default" : "outline"}
								size={"sm"}
								onClick={() => field.setValue(t)}
							>
								{t}
							</Button>
						))}
						<Button
							className="capitalize"
							variant={!field.state.value ? "destructive" : "outline"}
							size={"sm"}
							onClick={() => field.setValue(undefined)}
						>
							X
						</Button>
					</ButtonGroup>
				</div>
			)}
		</form.AppField>
	);
}
