import { Popover } from "@animate-ui/react/primitives/radix-ui";
import { CheckIcon, ChevronsUpDown, Plus, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "#/components/ui/command";
import { cn } from "#/lib/utils";
import type { SelectOption } from "#/types/common";

type Props = {
	label?: string;
	value: string | undefined;
	setValue: (v: string | undefined) => void;
	options: SelectOption[];
	entity: string;
	isSearchable?: boolean;
	isCreatable?: boolean;
	hideClear?: boolean;
	disabled?: boolean;
	onCreate?: () => void;
	className?: string;
};

export const SelectInput = ({
	label,
	value,
	setValue,
	options,
	className,
	isSearchable = false,
	isCreatable = false,
	hideClear = false,
	disabled = false,
	onCreate,
	entity,
}: Props) => {
	const curr = options.find((o) => o.value == value);
	const [selected, setSelected] = useState<SelectOption | undefined>(undefined);
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");

	useEffect(() => {
		if (curr) setSelected(curr);
	}, [curr]);

	const display = curr ?? selected;
	const showCommand = isSearchable || isCreatable;

	const handleCreate = () => {
		if (search && !options.find((i) => i.value === search)) {
			setSelected({ label: search, value: search });
			setOpen(false);
			setSearch("");
			onCreate?.();
		}
	};

	return (
		<Popover.Root onOpenChange={setOpen} open={open}>
			<Popover.Trigger asChild>
				<Button
					aria-expanded={open}
					className={cn(
						"w-full capitalize bg-input/30",
						"hover:bg-input/30",
						open && "border-ring ring-[3px] ring-ring/50",
						!display?.value
							? "text-muted-foreground justify-end"
							: "text-foreground justify-between",
						className,
					)}
					variant="outline"
					disabled={disabled}
				>
					{display?.value !== "" && display?.value !== undefined
						? display.label
						: (label ?? ``)}

					<ChevronsUpDown className="ml-2 size-4 shrink-0 text-muted-foreground" />
				</Button>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content className="w-full p-0 sm:min-w-75 z-99">
					<Command>
						{showCommand && (
							<CommandInput
								onValueChange={(val: string) => {
									setSearch(val);
									setValue(val);
								}}
								placeholder={`${isCreatable && options.length > 0 ? `Search or Add ${entity}` : options.length > 0 ? `Search ${entity}` : `Add ${entity}`}...`}
								value={search}
							/>
						)}
						<CommandList>
							<CommandEmpty>
								{showCommand && !!search ? (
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
											setValue(undefined);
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
											setValue(currentValue);
											setOpen(false);
										}}
										value={item.value}
									>
										<CheckIcon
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
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
};
