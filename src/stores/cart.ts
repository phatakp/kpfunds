import { create } from "zustand";
import type { BookingRequest } from "#/types/txns";

type CartState = {
	items: BookingRequest[];
};

type CartActions = {
	addToCart: (item: BookingRequest) => void;
	deleteFromCart: (itemId: string) => void;
	setQtyCart: (itemId: string, qty: number) => void;
	setAmtCart: (itemId: string, amt: number) => void;
	clearCart: () => void;
};

type CartStore = CartState & CartActions;

export const useCart = create<CartStore>((set) => ({
	items: [] as BookingRequest[],
	addToCart: (item: BookingRequest) =>
		set((state) => {
			const existing = state.items.find((i) => i.item.id === item.item.id);
			const items = existing
				? state.items.map((i) => (i.item.id === item.item.id ? item : i))
				: [...state.items, item];

			return { ...state, items };
		}),
	deleteFromCart: (itemId: string) =>
		set((state) => {
			const item = state.items.find((i) => i.item.id === itemId);
			if (!item) return state;

			return {
				...state,
				items: state.items.filter((i) => i.item.id !== itemId),
			};
		}),
	setQtyCart: (itemId: string, qty: number) =>
		set((state) => {
			const item = state.items.find((i) => i.item.id === itemId);
			if (!item) return state;

			return {
				...state,
				items: state.items.map((i) =>
					i.item.id === itemId
						? { ...i, quantity: qty, amount: qty * i.item.price }
						: i,
				),
			};
		}),
	setAmtCart: (itemId: string, amt: number) =>
		set((state) => {
			const item = state.items.find((i) => i.item.id === itemId);
			if (!item) return state;

			return {
				...state,
				items: state.items.map((i) =>
					i.item.id === itemId ? { ...i, amount: amt } : i,
				),
			};
		}),

	clearCart: () => set(() => ({ items: [] })),
}));

export const useCartTotal = () => {
	const items = useCart((state) => state.items);
	return items.reduce((acc, b) => acc + b.amount, 0);
};
