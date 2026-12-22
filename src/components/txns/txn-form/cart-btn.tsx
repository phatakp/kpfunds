import { ShoppingCartIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { COMMITTEE, TXN_TYPE } from "#/lib/constants";
import { Route } from "#/routes/__root";
import { useCart } from "#/stores/cart";
import type { Committee } from "#/types/enums";
import { TxnForm } from ".";
import { TxnFormProvider } from "./txn-form-context";

type Props = {
	committee: Committee;
	year: number;
};
export function CartBtn({ committee, year }: Props) {
	const { auth } = Route.useRouteContext();
	const items = useCart((state) => state.items);
	const clearCart = useCart((state) => state.clearCart);
	if (items.length === 0) return;
	const diff = items.find(
		(i) =>
			i.item.committee !== committee ||
			(committee === COMMITTEE.CULTURAL && i.item.year !== year),
	);
	if (diff) {
		clearCart();
		return;
	}

	return (
		<div className="fixed right-4 top-40 md:right-40 z-20">
			<Button
				variant={"success"}
				asModal
				className=" capitalize size-12"
				modalTitle={`Add ${committee === COMMITTEE.CULTURAL ? "Annadaan" : "Temple Item"} details`}
				modalContent={
					<TxnFormProvider
						committee={committee}
						year={year}
						type={TXN_TYPE.DONATION}
						userId={auth.userId ?? ""}
					>
						<TxnForm
							type={TXN_TYPE.DONATION}
							committee={committee}
							year={year}
						/>
					</TxnFormProvider>
				}
			>
				<ShoppingCartIcon /> {items.length}
			</Button>
		</div>
	);
}
