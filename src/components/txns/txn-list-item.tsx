import { format } from "date-fns";
import {
	Banknote,
	BanknoteArrowDown,
	BanknoteArrowUp,
	ChevronRight,
} from "lucide-react";
import { TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import type { FullTransaction } from "#/types/txns";
import { Amount } from "@/components/shared/amount";
import { Badge } from "@/components/ui/badge";
import { TxnListColumn } from "./txn-list-column";

type Props = {
	txn: FullTransaction;
};
export function TxnListItem({ txn }: Props) {
	const dt_str = format(txn.date, "MMM-dd");
	const [mon, dt] = dt_str.split("-");

	const isDonation = txn.txnType === TXN_TYPE.DONATION;
	const isExpense = txn.txnType === TXN_TYPE.EXPENSE;
	const isTransfer = txn.txnType === TXN_TYPE.TRANSFER;

	return (
		<>
			{/* On Small Screens */}
			<TxnListColumn
				size="sm"
				className={cn(
					"rounded-full size-9 col-span-2 p-0 flex items-center justify-center",
					isDonation
						? "bg-success text-success-foreground"
						: isExpense
							? "bg-destructive text-destructive-foreground"
							: "bg-secondary text-secondary-foreground",
				)}
			>
				{isDonation && <BanknoteArrowUp className="size-6" />}
				{isExpense && <BanknoteArrowDown className="size-6" />}
				{isTransfer && <Banknote className="size-6" />}
			</TxnListColumn>

			<TxnListColumn size="sm" className="col-span-9 grid truncate gap-1">
				<div className="flex items-center gap-2">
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
					{isDonation && txn.donation?.type && (
						<Badge className="rounded-sm capitalize" variant={"success"}>
							{txn.donation.type}
						</Badge>
					)}
				</div>
				<span className="text-foreground truncate capitalize">
					{txn?.donation?.resident?.id ?? txn.description}
				</span>
				<span className="text-xs text-muted-foreground capitalize">
					{txn.amountPaise < 0 ? "Paid by" : "Receiver"}:
					{`${txn.user.name} (${txn.user.flatId})`}
				</span>
				<Amount
					amount={Math.abs(normalizeMoney(txn.amountPaise))}
					containerClass="justify-start"
					className={cn(
						"text-base",
						isTransfer
							? "text-primary"
							: isExpense
								? "text-destructive"
								: "text-success",
					)}
				/>
			</TxnListColumn>

			<TxnListColumn size="sm">
				<ChevronRight className="size-4 text-muted-foreground" />
			</TxnListColumn>

			{/* For Large Screens */}
			<TxnListColumn size="md">
				<div
					className={cn(
						"rounded-full size-9 p-0 flex items-center justify-center",
						isDonation
							? "bg-success text-success-foreground"
							: isExpense
								? "bg-destructive text-destructive-foreground"
								: "bg-secondary text-secondary-foreground",
					)}
				>
					{isDonation && <BanknoteArrowUp className="size-6" />}
					{isExpense && <BanknoteArrowDown className="size-6" />}
					{isTransfer && <Banknote className="size-6" />}
				</div>
			</TxnListColumn>

			<TxnListColumn size="md" className="col-span-8 flex-col truncate gap-1">
				<div className="text-foreground flex items-center gap-3 capitalize truncate">
					<Badge
						variant={"secondary"}
						className="divide-x divide-secondary-foreground/50 rounded-sm"
					>
						<span className="pr-1">{mon}</span>
						<span>{dt}</span>
					</Badge>

					{isDonation && txn?.donation?.resident?.flatId && (
						<Badge variant={"outline"} className="capitalize rounded-sm">
							{txn?.donation?.resident?.flatId}
						</Badge>
					)}

					<Badge
						variant={txn.isCashTxn ? "destructive" : "secondary"}
						className="rounded-sm"
					>
						{txn.isCashTxn ? "Cash" : "Online"}
					</Badge>

					{txn.donation?.type && (
						<Badge className="rounded-sm capitalize" variant={"success"}>
							{txn.donation.type}
						</Badge>
					)}
				</div>
				<div className="text-base truncate">
					{txn?.donation?.resident?.name ?? txn.description}
				</div>
				<span className="text-sm text-muted-foreground capitalize">
					<strong>{txn.amountPaise < 0 ? "Paid by" : "Receiver"}:</strong>
					{`${txn.user.name} (${txn.user.flatId})`}
				</span>
			</TxnListColumn>

			<TxnListColumn
				size="md"
				className="col-span-3 items-center justify-end gap-2"
			>
				<Amount
					amount={Math.abs(normalizeMoney(txn.amountPaise))}
					className={cn(
						"text-lg",
						txn.txnType === TXN_TYPE.TRANSFER
							? "text-primary"
							: txn.amountPaise < 0
								? "text-destructive"
								: "text-success",
					)}
				/>
				<ChevronRight className="size-3.5 text-muted-foreground" />
			</TxnListColumn>
		</>
	);
}
