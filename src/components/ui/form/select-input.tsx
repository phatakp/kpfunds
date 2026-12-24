/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */
import { Check, ChevronsUpDown, Plus, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import type { SelectOption } from "#/types/common";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { type FormBaseProps, FormInputBase } from "./base";
import { DisabledInput } from "./disabled-input";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {
	options: SelectOption[];
	entity: string;
	isSearchable?: boolean;
	isCreatable?: boolean;
	hideClear?: boolean;
	onCreate?: () => void;
};

export const SelectInput = ({
	options,
	className,
	isSearchable = false,
	isCreatable = false,
	hideClear = false,
	onCreate,
	entity,
	...props
}: Props) => {
	const field = useFieldContext<SelectOption["value"]>();
	const curr = options.find((o) => o.value == field.state.value);
	const [selected, setSelected] = useState<SelectOption | undefined>(undefined);
	const display = curr ?? selected;

	const [open, setOpen] = useState(false);

	const [search, setSearch] = useState("");

	const handleCreate = () => {
		if (search && !options.find((i) => i.value === search)) {
			setSelected({ label: search, value: search });
			setOpen(false);
			setSearch("");
			onCreate?.();
		}
	};

	useEffect(() => {
		if (curr) setSelected(curr);
	}, [curr]);

	if (props.disabled)
		return <DisabledInput label={props.label} value={curr?.label} />;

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
							!display?.value
								? "text-muted-foreground justify-end"
								: "text-foreground justify-between",
							props.disabled && "opacity-80",
							className,
						)}
						variant="outline"
						disabled={props.disabled}
					>
						{display?.value !== "" && display?.value !== undefined
							? display.label
							: ``}

						<ChevronsUpDown className="ml-2 size-4 shrink-0 text-muted-foreground" />
					</Button>
				</PopoverTrigger>
				<PopoverContent className="w-full p-0 sm:min-w-75">
					<Command>
						{(isSearchable || isCreatable) && (
							<CommandInput
								onValueChange={(val: string) => {
									setSearch(val);
									field.setValue(val);
								}}
								placeholder={`${isCreatable && options.length > 0 ? `Search or Add ${entity}` : options.length > 0 ? `Search ${entity}` : `Add ${entity}`}...`}
								value={search}
							/>
						)}
						<CommandList>
							<CommandEmpty>
								{isCreatable && !!search ? (
									<Button
										className="w-full justify-start"
										onClick={handleCreate}
									>
										<Plus className="mr-2 size-4" />
										Add "{search}"
									</Button>
								) : (
									"No results found."
								)}
							</CommandEmpty>
							<CommandGroup>
								{curr && !hideClear && (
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
							{search &&
								!options.find((i) => i.value === search) &&
								options.length > 0 &&
								isCreatable && (
									<>
										<CommandSeparator />
										<CommandGroup>
											<CommandItem onSelect={handleCreate}>
												<Plus className="mr-2 size-4" />
												Add "{search}"
											</CommandItem>
										</CommandGroup>
									</>
								)}
						</CommandList>
					</Command>
				</PopoverContent>
			</Popover>
		</FormInputBase>
	);
};
