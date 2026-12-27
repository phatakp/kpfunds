/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { format, parse } from "date-fns";
import { Check, Filter, SquareDashed, XIcon } from "lucide-react";
import { useState } from "react";
import type { SelectOption } from "#/types/common";
import { Button, buttonVariants } from "@/components/ui/button";
import {
	Command,
	CommandGroup,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn, isValidDate } from "@/lib/utils";
import { ButtonGroup } from "../button-group";
import { Calendar } from "../calendar";
import { type FormBaseProps, FormInputBase } from "./base";
import { useFieldContext } from "./hooks";

type Props = FormBaseProps & {
	options: SelectOption[];
	hideClear?: boolean;
	isDate?: boolean;
};

export function FilterInput({
	options,
	isLoading = false,
	isDate = false,
	hideClear = false,
	className,
	...props
}: Props) {
	const field = useFieldContext<string | undefined>();
	const curr = options.find((o) => o.value == field.state.value);

	const [date, setDate] = useState<Date | undefined>(
		field.state.value && field.state.value.length === 10
			? parse(field.state.value, "yyyy-MM-dd", new Date())
			: undefined,
	);
	const [month, setMonth] = useState<Date | undefined>(date);

	const [open, setOpen] = useState(false);

	return (
		<FormInputBase {...props} hideLabel>
			<Popover onOpenChange={setOpen} open={open}>
				<PopoverTrigger asChild>
					<ButtonGroup>
						<Button
							aria-expanded={open}
							className={cn(
								buttonVariants({
									variant: field.state.value ? "success" : "destructive",
									size: "sm",
								}),
								"w-fit capitalize text-xs",
								open && "border-ring ring-[3px] ring-ring/50",

								className,
							)}
							variant="outline"
							disabled={props.disabled}
						>
							<Filter className={cn(!field.state.value && "opacity-50")} />
							{isDate && date
								? format(date, "MMM-yyyy")
								: curr?.value
									? curr.label
									: props.label}
						</Button>
						{((isDate && date) || curr?.value) && !hideClear && (
							<Button
								variant={field.state.value ? "success" : "destructive"}
								size={"icon-sm"}
								onClick={() => {
									field.setValue(undefined);
									setDate(undefined);
									setMonth(undefined);
								}}
							>
								<XIcon className="" />
							</Button>
						)}
					</ButtonGroup>
				</PopoverTrigger>
				{isDate ? (
					<PopoverContent
						className="w-auto overflow-hidden p-0 z-999"
						align="end"
						alignOffset={-8}
						sideOffset={10}
					>
						<Calendar
							mode="single"
							selected={date}
							captionLayout="dropdown"
							month={month}
							onMonthChange={setMonth}
							onSelect={(date) => {
								if (isValidDate(date)) {
									setDate(date);
									setMonth(date);
									field.setValue(format(date as Date, "yyyy-MM-dd"));
								}

								setOpen(false);
							}}
						/>
					</PopoverContent>
				) : (
					<PopoverContent className="w-full p-0">
						<Command>
							<CommandList>
								<CommandGroup>
									{options.map((item) => (
										<CommandItem
											key={item.value}
											className="capitalize justify-start"
											onSelect={(currentValue) => {
												field.setValue(currentValue);
												setOpen(false);
											}}
											value={item.value}
										>
											{curr?.value === item.value ? (
												<Check className={cn("mr-2 size-4")} />
											) : (
												<SquareDashed className={cn("mr-2 size-4")} />
											)}

											{item.label}
										</CommandItem>
									))}
								</CommandGroup>
							</CommandList>
						</Command>
					</PopoverContent>
				)}
			</Popover>
		</FormInputBase>
	);
}
