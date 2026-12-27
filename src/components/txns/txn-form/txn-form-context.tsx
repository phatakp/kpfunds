import { formOptions } from "@tanstack/react-form";
import { addMonths, format } from "date-fns";
import { createContext, type ReactNode, useContext } from "react";
import { useCreateTxn, useUpdateTxn } from "#/client/actions/txn.actions";
import { useAppForm } from "#/components/ui/form/hooks";
import { TxnFormSchema } from "#/integrations/zod/txn.schema";
import { getDefaultBooking, normalizeMoney } from "#/lib/utils";
import { useCart } from "#/stores/cart";
import type { Committee, TxnType } from "#/types/enums";
import type { FullTransaction, TxnFormValues } from "#/types/txns";

const TxnFormContext = createContext({} as { defaultValues: TxnFormValues });

export const TxnFormProvider = ({
	children,
	committee,
	year,
	type,
	txn,
	userId,
	isEditing = false,
}: {
	children: ReactNode;
	committee: Committee;
	year: number;
	type: TxnType;
	userId: string;
	isEditing?: boolean;
	txn?: FullTransaction;
}) => {
	const items = useCart((state) => state.items);
	const clearCart = useCart((state) => state.clearCart);

	const txnFormOptions = formOptions({
		defaultValues: {
			id: txn?.id ?? "",
			committee,
			year,
			amount: txn?.amountPaise
				? normalizeMoney(txn.amountPaise, false, txn.amountPaise < 0)
				: 0,
			date: format(txn?.date ?? new Date(), "yyyy-MM-dd"),
			description: txn?.description ?? "",
			remarks: txn?.remarks ?? "",
			txnType: type,
			isCashTxn: Boolean(txn?.isCashTxn),
			isSelfFunded: Boolean(txn?.isSelfFunded),
			isRecurring: false,
			userId: txn?.userId ?? userId,
			dateRange: {
				from: format(new Date(), "yyyy-MM-dd"),
				to: format(addMonths(new Date(), 12), "yyyy-MM-dd"),
			},
			toUserId: txn?.toUserId ?? "",
			donation: {
				flatId: "",
				residentId: txn?.donation?.resident?.id ?? "",
				isExternal: Boolean(txn?.donation?.isExternal),
				isConfirmed: Boolean(txn?.donation?.isConfirmed),
				isAdditional: Boolean(txn?.donation?.isAdditional),
				isItemized: Boolean(txn?.donation?.type) || items.length > 0,
				bookings: txn?.donation?.bookings
					? txn.donation.bookings.map((b) => ({
							id: b.id,
							quantity: normalizeMoney(b.quantity),
							amount: normalizeMoney(b.amountPaise),
							item: {
								id: b.item.id,
								name: b.item.name,
								committee,
								year,
								amount: normalizeMoney(b.item.amountPaise),
								quantity: normalizeMoney(b.item.quantity),
								price: normalizeMoney(b.item.pricePaise),
								bookedQty: normalizeMoney(b.item.bookedQty),
								bookedAmt: normalizeMoney(b.item.bookedAmtPaise),
							},
						}))
					: items.length > 0
						? items
						: [getDefaultBooking(committee, year)],
			},
		} as TxnFormValues,
	});

	const { mutate: newTxn } = useCreateTxn();
	const { mutate: updateTxn } = useUpdateTxn();

	const form = useAppForm({
		...txnFormOptions,
		validators: { onChange: TxnFormSchema },
		onSubmit: ({ value }) => {
			if (isEditing) updateTxn({ data: value });
			else {
				newTxn({ data: value });
				if (value.donation.isItemized) clearCart();
			}
		},
	});

	return (
		<TxnFormContext.Provider value={txnFormOptions}>
			<form
				className="px-4"
				onSubmit={(e) => {
					e.preventDefault();
					form.handleSubmit();
				}}
			>
				<form.AppForm>{children}</form.AppForm>
			</form>
		</TxnFormContext.Provider>
	);
};

export const useTxnFormContext = () => useContext(TxnFormContext);
