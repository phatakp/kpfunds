import { Search, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import { cn } from "#/lib/utils";
import { useTxnFormContext } from "./txn-filter-context";

export function SearchInput() {
	const options = useTxnFormContext();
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
				<div className="grid gap-0.5">
					<InputGroup
						className={cn(
							"bg-input transition-all duration-500 ease-in-out w-full",
						)}
					>
						<InputGroupAddon>
							<Search />
						</InputGroupAddon>
						<InputGroupInput
							placeholder={
								"Search txns... e.g. A-401 or John Doe or description"
							}
							name={field.name}
							value={q}
							onBlur={field.handleBlur}
							onChange={(e) => setQ(e.target.value)}
							onFocus={(e) => e.target.select()}
							className={cn(
								"w-full text-sm h-12",
								!field.state.value && "text-xs",
							)}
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
				</div>
			)}
		</form.AppField>
	);
}
