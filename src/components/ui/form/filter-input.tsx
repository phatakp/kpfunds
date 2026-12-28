/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { format, parse } from "date-fns";
import { Check, Filter, SquareDashed, XIcon } from "lucide-react";
import { useState } from "react";
import { Route } from "#/routes/__root";
import type { SelectOption } from "#/types/common";
import { Button, buttonVariants } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
	Command,
	CommandGroup,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import { SelectInput } from "@/components/ui/inputs/select-input";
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
	hideClear?: boolean;
	isDate?: boolean;
};

const MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];

export function FilterInput({
	options,
	isLoading = false,
	isDate = false,
	hideClear = false,
	className,
	...props
}: Props) {
	const { config } = Route.useRouteContext();
	const years = Array.from({ length: 5 }, (_, i) => config.activeYear - i)
		.filter((y) => y >= 2025)
		.map((c) => ({ label: c.toString(), value: c.toString() }));
	const months = Array.from({ length: 12 }, (_, i) => i)
		.map((c) => ({
			label: MONTHS[c],
			value: c.toString(),
		}))
		.sort((a, b) => Number(a.value) - Number(b.value));

	const field = useFieldContext<string | undefined>();
	const curr = options.find((o) => o.value == field.state.value);

	const [date, setDate] = useState<Date | undefined>(
		isDate && field.state.value && field.state.value.length === 10
			? parse(field.state.value, "yyyy-MM-dd", new Date())
			: undefined,
	);
	const [year, setYear] = useState<number | undefined>(
		isDate && field.state.value && field.state.value.length === 10
			? Number(field.state.value.split("-")[0])
			: undefined,
	);
	const [month, setMonth] = useState<number | undefined>(
		isDate && field.state.value && field.state.value.length === 10
			? Number(field.state.value.split("-")[1])
			: undefined,
	);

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
									if (isDate) {
										setDate(undefined);
										setMonth(undefined);
										setYear(undefined);
									}
									setOpen(false);
								}}
							>
								<XIcon className="" />
							</Button>
						)}
					</ButtonGroup>
				</PopoverTrigger>
				{isDate ? (
					<PopoverContent
						className="w-auto overflow-hidden p-0 z-2"
						align="end"
						alignOffset={-8}
						sideOffset={10}
					>
						<div className="flex flex-col gap-4">
							<div className="flex">
								<SelectInput
									label="Month"
									value={month?.toString()}
									setValue={(v) => {
										setMonth(v ? Number(v) : undefined);
									}}
									entity=""
									options={months}
									className="w-fit"
									hideClear
								/>
								<SelectInput
									label="Year"
									value={year?.toString()}
									setValue={(v) => {
										setYear(v ? Number(v) : undefined);
									}}
									entity=""
									options={years}
									className="w-fit"
									hideClear
								/>
							</div>
							<Button
								type="button"
								size={"sm"}
								onClick={() => {
									if (month && year)
										field.setValue(
											format(new Date(year, month, 1), "yyyy-MM-dd"),
										);
									setOpen(false);
								}}
								disabled={!month || !year}
							>
								Submit
							</Button>
						</div>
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
