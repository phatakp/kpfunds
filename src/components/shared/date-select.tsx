/** biome-ignore-all lint/a11y/useSemanticElements: <ignore> */

import { format, parse } from "date-fns";
import { XIcon } from "lucide-react";
import { type Dispatch, type SetStateAction, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Calendar } from "@/components/ui/calendar";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn, isValidDate } from "@/lib/utils";

type Props = {
	value: string | undefined;
	setValue: Dispatch<SetStateAction<string | undefined>>;
};

export function DateSelect({ value, setValue }: Props) {
	const [date, setDate] = useState<Date | undefined>(
		value ? parse(value, "yyyy-MM-dd", new Date()) : undefined,
	);
	const [month, setMonth] = useState<Date | undefined>(date);

	const [open, setOpen] = useState(false);

	return (
		<div className="flex items-center justify-between gap-2">
			<span className="text-sm sm:text-base dark:text-muted-foreground text-foreground">
				Showing Balances as of date
			</span>
			<Popover onOpenChange={setOpen} open={open}>
				<PopoverTrigger asChild>
					<ButtonGroup>
						<Button
							aria-expanded={open}
							className={cn(
								buttonVariants({
									variant: "outline",
									size: "sm",
								}),
								"w-fit capitalize text-xs",
								open && "border-ring ring-[3px] ring-ring/50",
							)}
							variant="outline"
						>
							{date ? format(date, "PP") : "Today"}
						</Button>
						{value && (
							<Button
								variant={"outline"}
								size={"icon-sm"}
								onClick={() => {
									setValue(undefined);
									setDate(undefined);
									setMonth(undefined);
								}}
							>
								<XIcon className="" />
							</Button>
						)}
					</ButtonGroup>
				</PopoverTrigger>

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
								setValue(format(date as Date, "yyyy-MM-dd"));
							}

							setOpen(false);
						}}
					/>
				</PopoverContent>
			</Popover>
		</div>
	);
}
