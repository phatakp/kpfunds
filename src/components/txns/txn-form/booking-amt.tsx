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
import { getStepAmount } from "#/lib/utils";
import { useCart, useCartTotal } from "#/stores/cart";
import type { BookingRequest } from "#/types/txns";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	idx: number;
	isDisabled: boolean;
};
export function BookingAmt({ idx, isDisabled }: Props) {
	const options = useTxnFormContext();
	const form = useTypedAppFormContext({ ...options });
	const field = useFieldContext<BookingRequest[]>();
	const setAmtCart = useCart((state) => state.setAmtCart);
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
		<form.AppField name={`donation.bookings[${idx}].amount`}>
			{(subField) => {
				const stepAmt = getStepAmount(subField.state.value);
				const availableAmt =
					field.state.value[idx].item.amount -
					field.state.value[idx].item.bookedAmt;

				const handleMinusClick = () => {
					const newAmt = Math.max(0, subField.state.value - stepAmt);
					subField.setValue(newAmt);
					setAmtCart(field.state.value[idx].item.id, newAmt);
					if (newAmt === 0) {
						field.removeValue(idx);
						deleteFromCart(field.state.value[idx].item.id);
					}
				};
				const handlePlusClick = () => {
					const newAmt = Math.min(availableAmt, subField.state.value + stepAmt);
					subField.setValue(newAmt);
					setAmtCart(field.state.value[idx].item.id, newAmt);
				};
				return (
					<InputGroup className="w-full border-0 outline-0 shadow-none shrink-0">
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
							className="w-fit text-center text-xs border-none text-secondary-foreground shrink-0"
							value={subField.state.value.toFixed(0)}
							onChange={(e) => {
								subField.setValue(+e.target.value);
								setAmtCart(field.state.value[idx].item.id, +e.target.value);
							}}
							onBlur={subField.handleBlur}
							onFocus={(e) => e.target.select()}
							disabled={isDisabled}
						/>
						<InputGroupAddon align={"inline-end"}>
							<InputGroupButton
								variant={"ghost"}
								size={"icon-xs"}
								onClick={handlePlusClick}
								disabled={isDisabled || subField.state.value >= availableAmt}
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
