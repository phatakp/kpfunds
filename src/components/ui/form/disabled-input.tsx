import { IndianRupeeIcon } from "lucide-react";
import { cn } from "#/lib/utils";
import { Badge } from "@/components/ui/badge";

type Props = {
	label: string;
	value: string | number | undefined;
	isAmount?: boolean;
};

export function DisabledInput({ label, value, isAmount }: Props) {
	return (
		<div className="relative w-full">
			<span
				className={cn(
					"transition-all duration-500 ease-in-out text-muted-foreground",
					"px-1",
					"absolute -translate-y-1/2 text-xs bg-card z-10",
					"opacity-50",
				)}
			>
				{label}
			</span>

			<Badge
				variant={"outline"}
				className="rounded-sm text-sm h-10 border-none shadow-lg shadow-input w-full justify-start text-muted-foreground opacity-80"
			>
				{isAmount && <IndianRupeeIcon className="text-muted-foreground" />}
				{value}
			</Badge>
		</div>
	);
}
