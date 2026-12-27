/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { Popover } from "@animate-ui/react/primitives/radix-ui";
import { addMonths, format, parse } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn, isValidDate } from "@/lib/utils";

type Props = {
	value: { from: string | undefined; to: string | undefined };
	setValue: ({ from, to }: { from: string; to: string }) => void;
	disabled?: boolean;
	className?: string;
};

export const DateRangeInput = ({
	value,
	setValue,
	disabled = false,
	className,
}: Props) => {
	const [open, setOpen] = useState(false);

	const [date, setDate] = useState<DateRange>({
		from: value.from ? parse(value.from, "yyyy-MM-dd", new Date()) : new Date(),
		to: value.to
			? parse(value.to, "yyyy-MM-dd", new Date())
			: addMonths(new Date(), 12),
	});

	return (
		<Popover.Root onOpenChange={setOpen} open={open}>
			<Popover.Trigger asChild>
				<Button
					aria-expanded={open}
					className={cn(
						"w-full justify-between  capitalize bg-input/30",
						"hover:bg-input/30",
						open && "border-ring ring-[3px] ring-ring/50",
						disabled && "opacity-80",
						className,
					)}
					variant="outline"
					disabled={disabled}
				>
					{date?.from ? (
						date.to ? (
							<>
								{format(date.from, "LLL dd, y")} -{" "}
								{format(date.to, "LLL dd, y")}
							</>
						) : (
							format(date.from, "LLL dd, y")
						)
					) : (
						<span>Pick a date</span>
					)}

					<CalendarIcon className="ml-2 size-4 shrink-0 text-muted-foreground md:hidden" />
				</Button>
			</Popover.Trigger>
			<Popover.Content
				className="w-auto overflow-hidden p-0 z-999"
				align="end"
				alignOffset={-8}
				sideOffset={10}
			>
				<Calendar
					mode="range"
					defaultMonth={date?.from}
					selected={date}
					numberOfMonths={2}
					onSelect={(date) => {
						if (isValidDate(date?.from) && isValidDate(date?.to)) {
							setDate({ from: date?.from, to: date?.to });
							setValue({
								from: format(date?.from as Date, "yyyy-MM-dd"),
								to: format(date?.to as Date, "yyyy-MM-dd"),
							});
						}

						setOpen(false);
					}}
				/>
			</Popover.Content>
		</Popover.Root>
	);
};
