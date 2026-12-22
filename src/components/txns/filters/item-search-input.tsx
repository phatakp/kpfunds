import { Search, XIcon } from "lucide-react";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import { cn } from "#/lib/utils";

type Props = {
	query: string | undefined;
	setQuery: Dispatch<SetStateAction<string | undefined>>;
};
export function ItemSearchInput({ query, setQuery }: Props) {
	const [q, setQ] = useState<string | undefined>(query);

	// Commit to TanStack Form after delay
	useEffect(() => {
		if (q === query) return;

		const timer = setTimeout(() => {
			setQuery(q);
		}, 500);

		return () => clearTimeout(timer);
	}, [query, setQuery, q]);

	return (
		<div className="grid gap-0.5 w-full sm:max-w-sm px-4 sm:mx-auto">
			<InputGroup
				className={cn(
					"bg-input/30 transition-all duration-500 ease-in-out w-full",
				)}
			>
				<InputGroupAddon>
					<Search />
				</InputGroupAddon>
				<InputGroupInput
					placeholder={"Search item to book"}
					value={q}
					onChange={(e) => setQ(e.target.value)}
					onFocus={(e) => e.target.select()}
					className={cn("w-full text-sm h-12")}
				/>
				{q && (
					<InputGroupAddon align="inline-end">
						<InputGroupButton
							variant={"secondary"}
							aria-label="Clear"
							title="Clear"
							size="icon-xs"
							onClick={() => {
								setQ(undefined);
							}}
						>
							<XIcon />
						</InputGroupButton>
					</InputGroupAddon>
				)}
			</InputGroup>
		</div>
	);
}
