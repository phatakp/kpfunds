import type {
	BUILDING,
	COMMITTEE,
	DONATION_FILTER,
	DONATION_TYPE,
	TXN_TYPE,
} from "#/lib/constants";

export type Building = (typeof BUILDING)[keyof typeof BUILDING];
export type Committee = (typeof COMMITTEE)[keyof typeof COMMITTEE];
export type TxnType = (typeof TXN_TYPE)[keyof typeof TXN_TYPE];
export type DonationType = (typeof DONATION_TYPE)[keyof typeof DONATION_TYPE];
export type DonationFilter =
	(typeof DONATION_FILTER)[keyof typeof DONATION_FILTER];
