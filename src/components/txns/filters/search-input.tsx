import { Search, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type z4 from "zod/v4";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";

type Props = {
	options: { defaultValues: z4.infer<typeof TxnFilterSchema> };
};
export function SearchInput({ options }: Props) {
	const form = useTypedAppFormContext({ ...options });
	const [q, setQ] = useState<string | undefined>(undefined);

	// Sync local state if form.reset() or external updates occur
	useEffect(() => {
		setQ(form.getFieldValue("query"));
	}, [form.getFieldValue]);

	// Commit to TanStack Form after delay
	useEffect(() => {
		if (q === form.getFieldValue("query")) return;

		const timer = setTimeout(() => {
			form.setFieldValue("query", q);
		}, 500);

		return () => clearTimeout(timer);
	}, [form.getFieldValue, form.setFieldValue, q]);

	return (
		<form.AppField name={"query"}>
			{(field) => (
				<InputGroup className={"bg-input/30"}>
					<InputGroupAddon>
						<Search />
					</InputGroupAddon>
					<InputGroupInput
						placeholder={"Search.. e.g John Doe or A-403"}
						name={field.name}
						value={q}
						onBlur={field.handleBlur}
						onChange={(e) => setQ(e.target.value)}
						onFocus={(e) => e.target.select()}
						className="w-full"
					/>
					{field.state.value && (
						<InputGroupAddon align="inline-end">
							<InputGroupButton
								variant={"secondary"}
								aria-label="Clear"
								title="Clear"
								size="icon-xs"
								onClick={() => {
									field.setValue(undefined);
								}}
							>
								<XIcon />
							</InputGroupButton>
						</InputGroupAddon>
					)}
				</InputGroup>
			)}
		</form.AppField>
	);
}
