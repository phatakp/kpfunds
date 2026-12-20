/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */
import { Check, ChevronsUpDown, XIcon } from "lucide-react";
import { useState } from "react";
import type { SelectOption } from "#/types/common";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { type FormBaseProps, FormInputBase } from "./base";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {
	options: SelectOption[];
};

export const FlatNumberInput = ({ options, className, ...props }: Props) => {
	const field = useFieldContext<SelectOption["value"]>();
	const curr = options.find((o) => o.value == field.state.value);

	const [open, setOpen] = useState(false);

	const [search, setSearch] = useState("");

	return (
		<FormInputBase {...props}>
			<Popover onOpenChange={setOpen} open={open}>
				<PopoverTrigger asChild>
					<Button
						aria-expanded={open}
						className={cn(
							"w-full capitalize bg-input/30",
							"hover:bg-input/30",
							open && "border-ring ring-[3px] ring-ring/50",
							!curr?.value
								? "text-muted-foreground justify-end"
								: "text-foreground justify-between",
							props.disabled && "opacity-80",
							className,
						)}
						variant="outline"
						disabled={props.disabled}
					>
						{curr?.value !== "" && curr?.value !== undefined ? curr.label : ``}

						<ChevronsUpDown className="ml-2 size-4 shrink-0 text-muted-foreground" />
					</Button>
				</PopoverTrigger>
				<PopoverContent className="w-full p-0 sm:min-w-75">
					<Command>
						<CommandInput
							onValueChange={(val: string) => {
								setSearch(val);
								field.setValue(val);
							}}
							placeholder={`Search Flat Number...`}
							value={search}
						/>
						<CommandList>
							<CommandEmpty>No results found</CommandEmpty>
							<CommandGroup>
								{curr && (
									<CommandItem
										className="text-destructive hover:text-destructive/80"
										onSelect={() => {
											field.setValue(undefined);
											setOpen(false);
										}}
										value={undefined}
									>
										<XIcon
											className={cn(
												"mr-2 size-4 text-destructive hover:text-destructive/80",
											)}
										/>
										Clear selection
									</CommandItem>
								)}
								{options.map((item) => (
									<CommandItem
										key={item.value}
										className="capitalize"
										onSelect={(currentValue) => {
											field.setValue(currentValue);
											setOpen(false);
										}}
										value={item.value}
									>
										<Check
											className={cn(
												"mr-2 size-4",
												curr?.value === item.value
													? "opacity-100"
													: "opacity-0",
											)}
										/>
										{item.label}
									</CommandItem>
								))}
							</CommandGroup>
						</CommandList>
					</Command>
				</PopoverContent>
			</Popover>
		</FormInputBase>
	);
};
