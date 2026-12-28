import type z4 from "zod/v4";
import type {
	DBBooking,
	DBDonation,
	DBDonationItem,
	DBResident,
	DBTxn,
	DBUser,
} from "#/db/schema";
import type {
	BookingFormSchema,
	DonationFormSchema,
	TxnFilterSchema,
	TxnFormSchema,
} from "#/integrations/zod/txn.schema";
import type { getTxnFilterDefaultValues } from "#/lib/utils";
import type { getCommitteeTotal } from "#/server/functions/txns.fn";
import type { PageMeta } from "./common";

export type Balance = Awaited<ReturnType<typeof getCommitteeTotal>>[number];
export type BookingWithItem = Pick<
	DBBooking,
	"id" | "quantity" | "amountPaise"
> & {
	item: Omit<DBDonationItem, "isAvailable" | "year" | "committee">;
};

export type FullDonation = DBDonation & {
	resident: DBResident | null;
	residentId: string | null;
	bookings: BookingWithItem[];
};

export type FullTransaction = DBTxn & {
	toUserId: string | null;
	donation: FullDonation | null;
	user: DBUser;
};

export type TxnPage = PageMeta & {
	items: FullTransaction[];
};

export type FullItem = DBDonationItem & {
	bookings: (Pick<DBBooking, "id" | "amountPaise" | "quantity"> & {
		donation: Pick<DBDonation, "isConfirmed" | "residentId">;
	})[];
};

export type ItemPage = PageMeta & {
	items: FullItem[];
};

export type TxnFilterFormOptions = ReturnType<typeof getTxnFilterDefaultValues>;
export type TxnFilterFormValues = z4.input<typeof TxnFilterSchema>;

export type DonationFormValues = z4.input<typeof DonationFormSchema>;
export type TxnFormValues = z4.input<typeof TxnFormSchema>;

export type BookingRequest = z4.input<typeof BookingFormSchema>;
