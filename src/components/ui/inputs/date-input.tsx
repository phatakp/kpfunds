/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { Popover } from "@animate-ui/react/primitives/radix-ui";
import { format, parse } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn, isValidDate } from "@/lib/utils";

type Props = {
	value: string | undefined;
	setValue: (v: string) => void;
	disabled?: boolean;
	className?: string;
};

export const DateInput = ({
	value,
	setValue,
	disabled = false,
	className,
}: Props) => {
	const [open, setOpen] = useState(false);

	const [date, setDate] = useState<Date>(
		value ? parse(value, "yyyy-MM-dd", new Date()) : new Date(),
	);
	const [month, setMonth] = useState<Date>(date);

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
					{format(date, "PP")}

					<CalendarIcon className="ml-2 size-4 shrink-0 text-muted-foreground" />
				</Button>
			</Popover.Trigger>
			<Popover.Content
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
							setDate(date as Date);
							setMonth(date as Date);
							setValue(format(date as Date, "yyyy-MM-dd"));
						}

						setOpen(false);
					}}
				/>
			</Popover.Content>
		</Popover.Root>
	);
};
