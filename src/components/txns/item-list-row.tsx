import { ChevronDown, DotSquareIcon, ShoppingCartIcon } from "lucide-react";
import type { DBDonationItem } from "#/db/schema";
import { COMMITTEE } from "#/lib/constants";
import { cn, getDefaultBooking, normalizeMoney } from "#/lib/utils";
import { useCart } from "#/stores/cart";
import { Amount } from "@/components/shared/amount";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { successToast } from "@/components/ui/toast";

type Props = {
	item: DBDonationItem;
	isActive: boolean;
};
export function ItemListRow({ item, isActive }: Props) {
	return (
		<>
			<div className="col-span-1">
				<AddtoCartBtn item={item} isActive={isActive} />
			</div>
			<div className="col-span-9 flex-col justify-center truncate gap-1">
				<div className="text-foreground flex items-center gap-3 capitalize truncate">
					<ItemPrice item={item} />
					<AvailableBadge item={item} />
				</div>

				<ItemDetails item={item} />
			</div>

			<div className="flex col-span-2 items-center justify-end gap-2">
				<ItemAmount item={item} />
			</div>
		</>
	);
}

function AddtoCartBtn({
	item,
	isActive,
	className,
}: {
	item: DBDonationItem;
	isActive: boolean;
	className?: string;
}) {
	const addToCart = useCart((state) => state.addToCart);

	const handleClick = () => {
		addToCart(getDefaultBooking(item.committee, item.year, item));
		successToast("Item added to cart");
	};

	return (
		<Button
			variant={"ghost"}
			size={"icon-sm"}
			className={cn(
				"w-full justify-center items-start flex-col h-auto",
				className,
			)}
			disabled={
				!item.isAvailable ||
				(item.committee === COMMITTEE.CULTURAL && !isActive)
			}
			onClick={handleClick}
		>
			{((item.committee === COMMITTEE.CULTURAL && isActive) ||
				item.committee === COMMITTEE.TEMPLE) &&
			item.isAvailable ? (
				<ShoppingCartIcon />
			) : (
				<DotSquareIcon />
			)}
		</Button>
	);
}

function ItemPrice({ item }: { item: DBDonationItem }) {
	if (item.committee === COMMITTEE.TEMPLE) return null;
	return (
		<Badge
			className="divide-x divide-secondary-foreground/50 rounded-sm"
			variant={"secondary"}
		>
			<Amount
				amount={normalizeMoney(item.pricePaise)}
				className="text-sm"
				containerClass="justify-start"
			/>
			{"/ qty"}
		</Badge>
	);
}

function AvailableBadge({ item }: { item: DBDonationItem }) {
	const percent =
		item.committee === COMMITTEE.TEMPLE
			? (item.bookedAmtPaise / item.amountPaise) * 100
			: (item.bookedQty / item.quantity) * 100;
	const available =
		item.committee === COMMITTEE.TEMPLE
			? item.bookedAmtPaise
			: item.quantity - item.bookedQty;

	return (
		<Badge
			className="rounded-sm"
			variant={percent > 70 ? "destructive" : "success"}
		>
			{`${item.committee === COMMITTEE.TEMPLE ? "Booked" : "Available"}: ${normalizeMoney(available)}`}
		</Badge>
	);
}

function ItemDetails({ item }: { item: DBDonationItem }) {
	return (
		<span className="text-foreground truncate capitalize md:text-base">
			{item.name}
		</span>
	);
}

function ItemAmount({
	item,
	className,
}: {
	item: DBDonationItem;
	className?: string;
}) {
	const available = item.amountPaise - item.bookedAmtPaise;
	return (
		<>
			<Amount
				amount={normalizeMoney(available)}
				containerClass={className}
				className={cn("text-base")}
			/>
			<ChevronDown className="size-3.5 text-muted-foreground" />
		</>
	);
}
