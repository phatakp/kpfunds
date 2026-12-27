import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useTypedAppFormContext } from "#/components/ui/form/hooks";
import { TextInput } from "#/components/ui/inputs/text-input";
import { cn } from "#/lib/utils";
import { useTxnFilterFormContext } from "./txn-filter-context";

export function SearchInput() {
	const options = useTxnFilterFormContext();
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
				<TextInput
					icon={<Search />}
					placeholder={"Search txns... e.g. A-401 or John Doe or description"}
					name={field.name}
					value={q}
					setValue={(v) => setQ(v?.toString())}
					className={cn("w-full text-sm h-12")}
					showClearBtn
				/>
			)}
		</form.AppField>
	);
}
