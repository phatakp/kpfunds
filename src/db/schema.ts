import { type AnyColumn, relations, sql } from "drizzle-orm";
import {
	check,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { BUILDING, COMMITTEE, DONATION_TYPE, TXN_TYPE } from "#/lib/constants";
import type { Building, Committee, DonationType, TxnType } from "#/types/enums";

const timestamps = () => ({
	createdAt: integer("created_at", { mode: "timestamp_ms" })
		.notNull()
		.default(sql`(unixepoch()*1000)`),
	updatedAt: integer("updated_at", { mode: "timestamp_ms" })
		.notNull()
		.default(sql`(unixepoch()*1000)`),
});

const isEnumCheck = (
	col: AnyColumn,
	enumObj: Record<string, string>,
	nullable = false,
) => {
	const colIdent = sql.raw(`"${col.name}"`);
	const values = sql.raw(
		Object.values(enumObj)
			.map((v) => `'${v.replace(/'/g, "''")}'`)
			.join(", "),
	);
	return nullable
		? sql`${colIdent} IS NULL OR ${colIdent} IN (${values})`
		: sql`${colIdent} IN (${values})`;
};

export const config = sqliteTable("config", {
	id: integer("id").primaryKey(),
	activeYear: integer("active_year").notNull(),
	isAnnadaanActive: integer("is_annadaan_active", { mode: "boolean" })
		.$type<boolean>() // TS type safety
		.notNull()
		.default(false), // 0 = false, 1 = true
});

export const flats = sqliteTable(
	"flats",
	{
		id: text("id").notNull().primaryKey(),
		building: text("building", {
			enum: Object.values(BUILDING) as [Building, ...Building[]],
		})
			.$type<Building>() // Type safety
			.notNull(),
		flatNumber: integer("flat_number").notNull(),
	},
	(t) => [
		check("user_building_check", isEnumCheck(t.building, BUILDING)),
		uniqueIndex("flat_unique_idx").on(t.building, t.flatNumber),
	],
);

export const users = sqliteTable("users", {
	id: text("id").notNull().primaryKey(),
	email: text("email").notNull().unique(),
	name: text("name").notNull(),
	imageUrl: text("image_url"),
	flatId: text("flat_id")
		.notNull()
		.references(() => flats.id, { onDelete: "cascade" }),
	isAdmin: integer("is_admin", { mode: "boolean" })
		.$type<boolean>() // TS type safety
		.notNull()
		.default(false), // 0 = false, 1 = true
	...timestamps(),
});

export const residents = sqliteTable("residents", {
	id: text("id").notNull().primaryKey(),
	name: text("name").notNull(),
	flatId: text("flat_id")
		.notNull()
		.references(() => flats.id, { onDelete: "cascade" }),
	isOwner: integer("is_owner", { mode: "boolean" })
		.$type<boolean>() // TS type safety
		.notNull()
		.default(true), // 0 = false, 1 = true
});

export const committeeMembers = sqliteTable(
	"committee_members",
	{
		committee: text("committee", {
			enum: Object.values(COMMITTEE) as [Committee, ...Committee[]],
		})
			.$type<Committee>() // Type safety
			.notNull(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		isActive: integer("is_active", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		...timestamps(),
	},
	(t) => [
		primaryKey({ columns: [t.userId, t.committee] }),
		check("member_committee_check", isEnumCheck(t.committee, COMMITTEE)),
	],
);

export const transactions = sqliteTable(
	"transactions",
	{
		id: text("id")
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		transferKey: text("transfer_key"),
		year: integer("year").notNull(),
		description: text("description"),

		amountPaise: integer("amount").notNull(),
		date: integer("date", { mode: "timestamp_ms" }).notNull(),
		committee: text("committee", {
			enum: Object.values(COMMITTEE) as [Committee, ...Committee[]],
		})
			.$type<Committee>() // Type safety
			.notNull(),
		txnType: text("txn_type", {
			enum: Object.values(TXN_TYPE) as [TxnType, ...TxnType[]],
		})
			.$type<TxnType>() // Type safety
			.notNull(),
		isCashTxn: integer("is_cash_txn", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		isSelfFunded: integer("is_self_funded", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		loggedBy: text("logged_by")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		remarks: text("remarks"),
		...timestamps(),
	},
	(t) => [
		index("transaction_committee_year_idx").on(t.committee, t.year),
		check("transaction_committee_check", isEnumCheck(t.committee, COMMITTEE)),
		check("transaction_type_check", isEnumCheck(t.txnType, TXN_TYPE)),
	],
);

export const donations = sqliteTable(
	"donations",
	{
		txnId: text("txn_id")
			.primaryKey()
			.references(() => transactions.id, { onDelete: "cascade" }),
		type: text("type", {
			enum: Object.values(DONATION_TYPE) as [DonationType, ...DonationType[]],
		}).$type<DonationType>(),
		isExternal: integer("is_external", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		isConfirmed: integer("is_confirmed", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		isAdditional: integer("is_additional", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(false), // 0 = false, 1 = true
		residentId: text("resident_id").references(() => residents.id, {
			onDelete: "cascade",
		}),
	},
	(t) => [
		index("donation_type_idx").on(t.type),
		check("donation_type_check", isEnumCheck(t.type, DONATION_TYPE, true)),
	],
);

export const donationItems = sqliteTable(
	"donation_items",
	{
		id: text("id").primaryKey(),
		year: integer("year").notNull(),
		committee: text("committee", {
			enum: Object.values(COMMITTEE) as [Committee, ...Committee[]],
		})
			.$type<Committee>() // Type safety
			.notNull(),
		name: text("name").notNull(),
		quantity: integer("quantity").notNull().default(0),
		pricePaise: integer("price").notNull().default(0),
		amountPaise: integer("amount").notNull().default(0),
		bookedQty: integer("booked_qty").notNull().default(0),
		bookedAmtPaise: integer("booked_amt").notNull().default(0),
		isAvailable: integer("is_available", { mode: "boolean" })
			.$type<boolean>() // TS type safety
			.notNull()
			.default(true), // 0 = false, 1 = true
	},
	(t) => [
		uniqueIndex("donation_item_committee_name_uq").on(
			t.name,
			t.committee,
			t.year,
		),
		index("donation_item_committee_available_idx").on(t.committee),
		check("donation_item_amount_positive", sql`${t.amountPaise} >= 0`),
		check("donation_item_quantity_positive", sql`${t.quantity} >= 0`),
		check("donation_item_committee_check", isEnumCheck(t.committee, COMMITTEE)),
	],
);

export const donationItemBookings = sqliteTable(
	"donation_item_bookings",
	{
		id: text("id").primaryKey(),
		donationId: text("donation_id")
			.notNull()
			.references(() => donations.txnId, { onDelete: "cascade" }),
		itemId: text("item_id")
			.notNull()
			.references(() => donationItems.id, { onDelete: "cascade" }),
		quantity: integer("quantity").notNull().default(0),
		amountPaise: integer("amount").notNull().default(0),
	},
	(t) => [
		index("donation_booking_transaction_idx").on(t.donationId),
		index("donation_booking_item_idx").on(t.itemId),
		uniqueIndex("donation_booking_transaction_item_uq").on(
			t.donationId,
			t.itemId,
		),
		check("donation_booking_quantity_positive", sql`${t.quantity} >= 0`),
		check("donation_booking_unit_amount_positive", sql`${t.amountPaise} >= 0`),
	],
);

// Relations
export const flatRelations = relations(flats, ({ many }) => ({
	users: many(users),
	residents: many(residents),
}));

export const userRelations = relations(users, ({ many, one }) => ({
	members: many(committeeMembers),
	txns: many(transactions, { relationName: "user" }),
	loggedTxns: many(transactions, { relationName: "logger" }),
	userFlat: one(flats, {
		fields: [users.flatId],
		references: [flats.id],
		relationName: "userFlat",
	}),
}));

export const residentRelations = relations(residents, ({ many, one }) => ({
	flat: one(flats, {
		fields: [residents.flatId],
		references: [flats.id],
		relationName: "flat",
	}),
	donations: many(donations),
}));

export const committeeMemberRelations = relations(
	committeeMembers,
	({ one }) => ({
		user: one(users, {
			fields: [committeeMembers.userId],
			references: [users.id],
			relationName: "user",
		}),
	}),
);

export const transactionRelations = relations(transactions, ({ one }) => ({
	user: one(users, {
		fields: [transactions.userId],
		references: [users.id],
		relationName: "user",
	}),
	logger: one(users, {
		fields: [transactions.loggedBy],
		references: [users.id],
		relationName: "logger",
	}),
	donation: one(donations, {
		fields: [transactions.id],
		references: [donations.txnId],
		relationName: "txn",
	}),
}));

export const donationRelations = relations(donations, ({ one, many }) => ({
	txn: one(transactions, {
		fields: [donations.txnId],
		references: [transactions.id],
		relationName: "txn",
	}),
	resident: one(residents, {
		fields: [donations.residentId],
		references: [residents.id],
		relationName: "resident",
	}),
	bookings: many(donationItemBookings),
}));

export const donationItemsRelations = relations(donationItems, ({ many }) => ({
	bookings: many(donationItemBookings),
}));

export const donationItemBookingsRelations = relations(
	donationItemBookings,
	({ one }) => ({
		donation: one(donations, {
			fields: [donationItemBookings.donationId],
			references: [donations.txnId],
			relationName: "donation",
		}),
		item: one(donationItems, {
			fields: [donationItemBookings.itemId],
			references: [donationItems.id],
			relationName: "item",
		}),
	}),
);

//DBTypes
export type DBFlat = typeof flats.$inferSelect;
export type DBConfig = typeof config.$inferSelect;
export type DBUser = typeof users.$inferSelect;
export type DBMember = typeof committeeMembers.$inferSelect;
export type DBResident = typeof residents.$inferSelect;
export type DBTxn = typeof transactions.$inferSelect;
export type DBDonation = typeof donations.$inferSelect;
export type DBDonationItem = typeof donationItems.$inferSelect;
export type DBBooking = typeof donationItemBookings.$inferSelect;
