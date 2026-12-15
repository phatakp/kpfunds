import { COMMITTEE } from "#/lib/constants";
import type { Committee } from "#/types/enums";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { capitalize, cn } from "@/lib/utils";

type Props = {
	committee: Committee;
	handleSelect: (committee: Committee) => void;
	className?: string;
};

export function CommitteeSelect({ committee, handleSelect, className }: Props) {
	return (
		<InputGroup
			className={cn(
				"dark:border-none h-9 w-full dark:focus:outline-none dark:focus:ring-0 dark:focus:border-0",
				className,
			)}
		>
			<InputGroupInput
				className="pe-0 text-xs"
				value={`Show for Committee`}
				readOnly
			/>
			<InputGroupAddon align={"inline-end"}>
				<Select onValueChange={handleSelect} value={committee}>
					<SelectTrigger className="w-full text-foreground">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							{Object.values(COMMITTEE).map((c) => (
								<SelectItem key={c} value={c}>
									{capitalize(c)}
								</SelectItem>
							))}
						</SelectGroup>
					</SelectContent>
				</Select>
			</InputGroupAddon>
		</InputGroup>
	);
}
