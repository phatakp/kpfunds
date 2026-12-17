import { format } from "date-fns";
import { ChevronRight } from "lucide-react";
import { TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import type { FullTransaction } from "#/types/txns";
import { Amount } from "@/components/shared/amount";
import { Badge } from "@/components/ui/badge";

type Props = {
	txn: FullTransaction;
};
export function TxnListItem({ txn }: Props) {
	const dt_str = format(txn.date, "MMM-dd");
	const [mon, dt] = dt_str.split("-");
	return (
		<>
			<Badge
				variant={"secondary"}
				className="divide-x divide-secondary-foreground/50 rounded-sm hidden md:inline-flex"
			>
				<span className="pr-1">{mon}</span>
				<span>{dt}</span>
			</Badge>

			<div className="col-span-8 md:col-span-5 grid truncate gap-1">
				<div className="flex items-center gap-2 md:hidden">
					<Badge
						className="divide-x divide-secondary-foreground/50 rounded-sm"
						variant={"secondary"}
					>
						<span className="pr-1">{mon}</span>
						<span>{dt}</span>
					</Badge>
					{txn.isCashTxn && (
						<Badge className="rounded-sm" variant={"destructive"}>
							Cash
						</Badge>
					)}
					{txn.donation?.type && (
						<Badge className="rounded-sm capitalize" variant={"success"}>
							{txn.donation.type}
						</Badge>
					)}
				</div>
				<span className="text-foreground md:hidden">
					{txn?.donation?.resident?.id ?? txn.description}
				</span>
				<div className="text-foreground hidden md:flex md:items-center gap-3">
					{txn?.donation?.resident?.name ?? txn.description}
					<div>
						{txn.donation?.type && (
							<Badge className="rounded-sm capitalize" variant={"success"}>
								{txn.donation.type}
							</Badge>
						)}
						{txn.donation?.txnId && txn.isCashTxn && (
							<Badge className="rounded-sm capitalize" variant={"destructive"}>
								Cash
							</Badge>
						)}
					</div>
				</div>
				<span className="text-xs text-muted-foreground md:hidden">
					{txn.amountPaise < 0 ? "Paid by" : "Receiver"}:
					{`${txn.user.name} (${txn.user.flatId})`}
				</span>
			</div>

			<Badge
				variant={
					txn.txnType !== TXN_TYPE.DONATION
						? txn.isCashTxn
							? "destructive"
							: "outline"
						: txn?.donation?.resident?.flatId
							? "outline"
							: "success"
				}
				className="hidden md:inline-flex rounded-sm"
			>
				{txn.txnType !== TXN_TYPE.DONATION
					? txn.isCashTxn
						? "Cash"
						: "Online"
					: (txn?.donation?.resident?.flatId ?? "N/A")}
			</Badge>

			<span className="hidden md:inline-flex md:col-span-3 text-muted-foreground">
				{`${txn.user.name} (${txn.user.flatId})`}
			</span>

			<div className="col-span-4 md:col-span-2 flex items-center justify-end md:gap-2">
				<Amount
					amount={Math.abs(normalizeMoney(txn.amountPaise))}
					className={cn(
						"text-sm",
						txn.amountPaise < 0 ? "text-destructive" : "text-success",
					)}
				/>
				<ChevronRight className="size-3.5 text-muted-foreground" />
			</div>
		</>
	);
}
