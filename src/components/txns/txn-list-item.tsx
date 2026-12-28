import { format } from "date-fns";
import {
	Banknote,
	BanknoteArrowDown,
	BanknoteArrowUp,
	ChevronDown,
} from "lucide-react";
import { DONATION_TYPE, TXN_TYPE } from "#/lib/constants";
import { cn, normalizeMoney } from "#/lib/utils";
import type { FullTransaction } from "#/types/txns";
import { Amount } from "@/components/shared/amount";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListColumn } from "./list-column";

type Props = {
	txn: FullTransaction;
};
export function TxnListItem({ txn }: Props) {
	return (
		<>
			{/* On Small Screens */}
			<ListColumn size="sm" className="col-span-2">
				<TxnIcon txn={txn} />
			</ListColumn>

			<ListColumn size="sm" className="col-span-9 grid truncate gap-1">
				<div className="flex items-center gap-2">
					<TxnDate txn={txn} />
					<TxnCashBadge txn={txn} />
					<TxnAdditionalBadge txn={txn} />
					<TxnExternalBadge txn={txn} />
					<TxnSelfFundBadge txn={txn} />
					<TxnDonationTypeBadge txn={txn} />
				</div>
				<TxnDetails txn={txn} />
				<TxnUser txn={txn} />
				<TxnRemarks txn={txn} />
				<TxnAmount txn={txn} className="justify-start" />
			</ListColumn>

			<ListColumn size="sm">
				<ChevronDown className="size-4 text-muted-foreground" />
			</ListColumn>

			{/* For Large Screens */}
			<ListColumn size="md">
				<TxnIcon txn={txn} />
			</ListColumn>

			<ListColumn size="md" className="col-span-8 flex-col truncate gap-1">
				<div className="text-foreground flex items-center gap-3 capitalize truncate">
					<TxnDate txn={txn} />
					<TxnCashBadge txn={txn} showAll />
					<TxnSelfFundBadge txn={txn} />
					<TxnAdditionalBadge txn={txn} />
					<TxnExternalBadge txn={txn} />
					<TxnDonationTypeBadge txn={txn} />
				</div>

				<TxnDetails txn={txn} />
				<TxnUser txn={txn} />
				<TxnRemarks txn={txn} />
			</ListColumn>

			<ListColumn
				size="md"
				className="col-span-3 items-center justify-end gap-2"
			>
				<TxnAmount txn={txn} />
			</ListColumn>
		</>
	);
}

function TxnIcon({ txn }: { txn: FullTransaction; className?: string }) {
	const isDonation = txn.txnType === TXN_TYPE.DONATION;
	const isExpense = txn.txnType === TXN_TYPE.EXPENSE;
	const isTransfer = txn.txnType === TXN_TYPE.TRANSFER;
	return (
		<Button
			variant={isDonation ? "success" : isExpense ? "destructive" : "default"}
			size={"icon"}
			disabled
		>
			{isDonation && <BanknoteArrowUp className="size-6" />}
			{isExpense && <BanknoteArrowDown className="size-6" />}
			{isTransfer && <Banknote className="size-6" />}
		</Button>
	);
}

function TxnDate({ txn }: { txn: FullTransaction }) {
	const dt_str = format(txn.date, "MMM-dd-yyyy");
	const [mon, dt, yr] = dt_str.split("-");

	return (
		<Badge
			className="divide-x divide-secondary-foreground/50 rounded-sm"
			variant={"secondary"}
		>
			<span className="pr-1">{mon}</span>
			<span className="pr-1">{dt}</span>
			<span>{yr}</span>
		</Badge>
	);
}

function TxnCashBadge({
	txn,
	showAll = false,
}: {
	txn: FullTransaction;
	showAll?: boolean;
}) {
	if (!txn.isCashTxn && !showAll) return null;

	return (
		<Badge
			className="rounded-sm"
			variant={txn.isCashTxn ? "destructive" : "outline"}
		>
			{txn.isCashTxn ? "Cash" : "Online"}
		</Badge>
	);
}

function TxnSelfFundBadge({ txn }: { txn: FullTransaction }) {
	if (!txn.isSelfFunded) return null;

	return <Badge className="rounded-sm">{"Self-Funded"}</Badge>;
}

function TxnDonationTypeBadge({ txn }: { txn: FullTransaction }) {
	if (!txn.donation?.type) return null;

	return (
		<Badge className="rounded-sm" variant={"success"}>
			{txn.donation.type === DONATION_TYPE.ANNADAAN
				? "Annadaan"
				: "Temple Item"}
		</Badge>
	);
}

function TxnAdditionalBadge({ txn }: { txn: FullTransaction }) {
	if (!txn.donation?.isAdditional) return null;

	return (
		<Badge className="rounded-sm" variant={"success"}>
			Additional
		</Badge>
	);
}

function TxnExternalBadge({ txn }: { txn: FullTransaction }) {
	if (!txn.donation?.isExternal) return null;

	return (
		<Badge className="rounded-sm" variant={"success"}>
			External
		</Badge>
	);
}

function TxnUser({ txn }: { txn: FullTransaction }) {
	return (
		<span className="text-xs text-muted-foreground capitalize md:text-sm">
			<strong>{txn.amountPaise < 0 ? "Paid by" : "Receiver"}:</strong>
			{`${txn.user.name} (${txn.user.flatId})`}
		</span>
	);
}

function TxnRemarks({ txn }: { txn: FullTransaction }) {
	return (
		<span className="text-xs text-muted-foreground capitalize">
			{txn.remarks}
		</span>
	);
}

function TxnDetails({ txn }: { txn: FullTransaction }) {
	return (
		<span className="text-foreground truncate capitalize md:text-base">
			{txn?.donation?.resident?.id ?? txn.description}
		</span>
	);
}

function TxnAmount({
	txn,
	className,
}: {
	txn: FullTransaction;
	className?: string;
}) {
	return (
		<>
			<Amount
				amount={Math.abs(normalizeMoney(txn.amountPaise))}
				containerClass={className}
				className={cn(
					"text-lg",
					txn.txnType === TXN_TYPE.TRANSFER
						? "text-primary"
						: txn.amountPaise < 0
							? "text-destructive"
							: "text-success",
				)}
			/>
			<ChevronDown className="size-3.5 text-muted-foreground hidden md:flex" />
		</>
	);
}
