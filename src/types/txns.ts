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
	donation: DBDonation;
	user: DBUser;
	resident: DBResident;
	flat: DBFlat;
	bookings: BookingWithItem[];
};

export type TxnPage = PageMeta & {
	items: FullTransaction[];
};
