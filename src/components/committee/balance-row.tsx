import { Amount } from "#/components/shared/amount";
import { TableCell, TableRow } from "#/components/ui/table";
import { cn, normalizeMoney } from "#/lib/utils";

type Props = {
	title: string;
	amount: number;
	className?: string;
	amtClass?: string;
	iconClass?: string;
};

export function BalanceRow({
	title,
	amount,
	className,
	amtClass,
	iconClass,
}: Props) {
	return (
		<TableRow className={cn(className)}>
			<TableCell className="text-sm capitalize w-full truncate">
				{title}
			</TableCell>
			<TableCell className="text-right w-fir">
				<Amount
					amount={normalizeMoney(amount)}
					className={cn("text-base font-normal", amtClass)}
					iconClass={cn("size-3", iconClass)}
				/>
			</TableCell>
		</TableRow>
	);
}
