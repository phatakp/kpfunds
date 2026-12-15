import { Route } from "#/routes/__root";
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
import { cn } from "@/lib/utils";

type Props = {
	year: number;
	handleSelect: (year: string) => void;
	className?: string;
};

export function YearSelect({ year, handleSelect, className }: Props) {
	const { config } = Route.useRouteContext();
	const years = Array.from(
		{ length: 5 },
		(_, i) => config.activeYear - i,
	).filter((y) => y >= 2025); // Only show years from 2025 onwards till active year

	return (
		<InputGroup
			className={cn(
				"dark:border-none h-9 w-full dark:focus:outline-none dark:focus:ring-0 dark:focus:border-0",
				className,
			)}
		>
			<InputGroupInput
				className="pe-0 text-xs"
				value={`Show for Year`}
				readOnly
			/>
			<InputGroupAddon align={"inline-end"}>
				<Select onValueChange={handleSelect} value={year.toString()}>
					<SelectTrigger className="w-full text-foreground">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectGroup>
							{years.map((y) => (
								<SelectItem key={y} value={y.toString()}>
									{y}
								</SelectItem>
							))}
						</SelectGroup>
					</SelectContent>
				</Select>
			</InputGroupAddon>
		</InputGroup>
	);
}
