import { useSelector } from "@tanstack/react-form";
import { Minus, Plus } from "lucide-react";
import { useEffect } from "react";
import {
	useFieldContext,
	useTypedAppFormContext,
} from "#/components/ui/form/hooks";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "#/components/ui/input-group";
import { getStepQty } from "#/lib/utils";
import { useCart, useCartTotal } from "#/stores/cart";
import type { BookingRequest } from "#/types/txns";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	idx: number;
	isDisabled: boolean;
};
export function BookingQty({ idx, isDisabled }: Props) {
	const options = useTxnFormContext();
	const form = useTypedAppFormContext({ ...options });
	const field = useFieldContext<BookingRequest[]>();
	const setQtyCart = useCart((state) => state.setQtyCart);
	const deleteFromCart = useCart((state) => state.deleteFromCart);
	const total = useCartTotal();
	const bookings = useSelector(
		form.store,
		(state) => state.values.donation.bookings,
	);
	const bookingsTotal = bookings.reduce((acc, b) => acc + b.amount, 0);

	useEffect(() => {
		if (total) form.setFieldValue("amount", total);
		else form.setFieldValue("amount", bookingsTotal);
	}, [total, bookingsTotal, form.setFieldValue]);

	return (
		<form.AppField name={`donation.bookings[${idx}].quantity`}>
			{(subField) => {
				const stepQty = getStepQty(subField.state.value);
				const availableQty =
					field.state.value[idx].item.quantity -
					field.state.value[idx].item.bookedQty;

				const handleMinusClick = () => {
					const newQty = Math.max(0, subField.state.value - stepQty);
					const newAmt = newQty * field.state.value[idx].item.price;
					subField.setValue(newQty);
					form.setFieldValue(`donation.bookings[${idx}].amount`, newAmt);
					setQtyCart(field.state.value[idx].item.id, newQty);
					if (newQty === 0) {
						field.removeValue(idx);
						deleteFromCart(field.state.value[idx].item.id);
					}
				};
				const handlePlusClick = () => {
					const newQty = Math.min(availableQty, subField.state.value + stepQty);
					const newAmt = newQty * field.state.value[idx].item.price;
					subField.setValue(newQty);
					form.setFieldValue(`donation.bookings[${idx}].amount`, newAmt);
					setQtyCart(field.state.value[idx].item.id, newQty);
				};
				return (
					<InputGroup className="w-full border-0 outline-0 shadow-none">
						<InputGroupAddon align="inline-start">
							<InputGroupButton
								variant={"ghost"}
								size={"icon-xs"}
								onClick={handleMinusClick}
								disabled={isDisabled || subField.state.value <= 0}
							>
								<Minus className="size-3.5" />
							</InputGroupButton>
						</InputGroupAddon>
						<InputGroupInput
							className="w-full text-center text-xs border-none text-secondary-foreground"
							value={subField.state.value.toFixed(1)}
							readOnly
						/>
						<InputGroupAddon align={"inline-end"}>
							<InputGroupButton
								variant={"ghost"}
								size={"icon-xs"}
								onClick={handlePlusClick}
								disabled={isDisabled || subField.state.value >= availableQty}
							>
								<Plus className="size-4" />
							</InputGroupButton>
						</InputGroupAddon>
					</InputGroup>
				);
			}}
		</form.AppField>
	);
}
