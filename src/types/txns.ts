import type {
	DBBooking,
	DBDonation,
	DBDonationItem,
	DBFlat,
	DBResident,
	DBTxn,
	DBUser,
} from "#/db/schema";
import type { getMemberTotal } from "#/server/functions/txns.fn";
import type { PageMeta } from "./common";

export type UserBalance = Awaited<ReturnType<typeof getMemberTotal>>[number];
export type BookingWithItem = Pick<
	DBBooking,
	"id" | "quantity" | "amountPaise"
> & {
	item: Pick<DBDonationItem, "id" | "name" | "pricePaise">;
};

export type FullTransaction = DBTxn & {
	donation:
		| (DBDonation & {
				resident: DBResident | null;
				bookings: BookingWithItem[];
		  })
		| null;
	user: DBUser;
};

export type TxnPage = PageMeta & {
	items: FullTransaction[];
};
