import type z4 from "zod/v4";
import type {
	DBBooking,
	DBDonation,
	DBDonationItem,
	DBResident,
	DBTxn,
	DBUser,
} from "#/db/schema";
import type { TxnFilterSchema } from "#/integrations/zod/txn.schema";
import type { getTxnFilterDefaultValues } from "#/lib/utils";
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
	toUserId: string | null;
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

export type TxnFilterFormOptions = ReturnType<typeof getTxnFilterDefaultValues>;
export type TxnFilterFormValues = z4.input<typeof TxnFilterSchema>;
