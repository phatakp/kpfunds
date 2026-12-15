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
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {
	options: SelectOption[];
	isCreatable?: boolean;
	onCreate?: (val: string) => void;
};

export const SelectInput = ({
	options,
	className,
	isCreatable = false,
	onCreate,
	...props
}: Props) => {
	const field = useFieldContext<SelectOption["value"]>();
	const [currValue, setCurrValue] = useState<SelectOption | undefined>(
		undefined,
	);
	const [open, setOpen] = useState(false);
	const [selected, setSelected] = useState<SelectOption>({
		label: "",
		value: undefined,
	});
	const [search, setSearch] = useState("");

	useEffect(() => {
		const curr = options.find((o) => o.value == field.state.value);
		setCurrValue(curr);
		if (curr) setSelected(curr);
	}, [options, field.state.value]);

	const handleCreate = () => {
		if (search && !options.find((i) => i.value === search)) {
			setSelected({ value: search.toLowerCase(), label: search });
			setOpen(false);
			setSearch("");
			onCreate?.(search);
		}
	};

	return (
		<FormInputBase {...props}>
			<Popover onOpenChange={setOpen} open={open}>
				<PopoverTrigger asChild>
					<Button
						aria-expanded={open}
						className={cn(
							"w-full  sm:min-w-75 capitalize bg-input/30",
							"hover:bg-input/30",
							open && "border-ring ring-[3px] ring-ring/50",
							!selected?.value
								? "text-muted-foreground justify-end"
								: "text-foreground justify-between",
							className,
						)}
						variant="outline"
						disabled={props.disabled}
					>
						{selected?.value !== "" && selected.value !== undefined
							? selected.label
							: ``}

						<ChevronsUpDown className="ml-2 size-4 shrink-0 text-muted-foreground" />
					</Button>
				</PopoverTrigger>
				<PopoverContent className="w-full p-0 sm:min-w-75">
					<Command>
						<CommandInput
							onValueChange={setSearch}
							placeholder={`Search ${isCreatable ? "or create" : ""}...`}
							value={search}
						/>
						<CommandList>
							<CommandEmpty>
								{isCreatable ? (
									<Button
										className="w-full justify-start"
										onClick={handleCreate}
										variant="ghost"
									>
										<Plus className="mr-2 size-4" />
										Create "{search}"
									</Button>
								) : (
									"No results found."
								)}
							</CommandEmpty>
							<CommandGroup>
								{currValue && (
									<CommandItem
										className="text-destructive hover:text-destructive/80"
										onSelect={() => {
											setSelected({
												label: "",
												value: undefined,
											});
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
											const opt = options.find((i) => i.value === currentValue);
											if (opt) setSelected(opt);
											field.setValue(currentValue);
											setOpen(false);
										}}
										value={item.value}
									>
										<Check
											className={cn(
												"mr-2 size-4",
												selected?.value === item.value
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
												Create "{search}"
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
