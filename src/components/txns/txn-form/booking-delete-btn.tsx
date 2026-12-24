import { TrashIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	useFieldContext,
	useTypedAppFormContext,
} from "#/components/ui/form/hooks";
import { useCart } from "#/stores/cart";
import type { BookingRequest } from "#/types/txns";
import { useTxnFormContext } from "./txn-form-context";

type Props = {
	idx: number;
};
export function BookingDeleteBtn({ idx }: Props) {
	const options = useTxnFormContext();
	const form = useTypedAppFormContext({ ...options });
	const field = useFieldContext<BookingRequest[]>();
	const deleteFromCart = useCart((state) => state.deleteFromCart);

	return (
		<form.AppField name={`donation.bookings[${idx}].item.id`}>
			{(subField) => (
				<Button
					variant={"destructive"}
					size={"icon-sm"}
					onClick={() => {
						field.removeValue(idx);
						deleteFromCart(subField.state.value);
					}}
				>
					<TrashIcon className="size-3.5" />
				</Button>
			)}
		</form.AppField>
	);
}
