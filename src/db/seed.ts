import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "dotenv";
import { eq, inArray, type SQL, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { BUILDING } from "#/lib/constants";
import { db } from "./index";
import {
	committeeMembers,
	config as configTb,
	type DBBooking,
	type DBDonation,
	type DBDonationItem,
	type DBFlat,
	type DBMember,
	type DBResident,
	type DBTxn,
	type DBUser,
	donationItemBookings,
	donationItems,
	donations,
	flats,
	residents,
	transactions,
	users,
} from "./schema";

config({ path: ".env.local" });
config({ path: ".env" });

async function read(fileName: string) {
	const filePath = join(process.cwd(), "src/db/data", fileName);
	const rawData = await readFile(filePath, "utf-8");
	return JSON.parse(rawData);
}

async function seedConfig() {
	await db
		.insert(configTb)
		.values({ activeYear: 2026, isAnnadaanActive: false })
		.onConflictDoNothing();
	console.log(`Successfully seeded Config  records.`);
}

async function seedFlats() {
	const records: DBFlat[] = Object.values(BUILDING).flatMap((b) => {
		const maxFloors = [BUILDING.C, BUILDING.D].includes(b) ? 11 : 12;
		const floors = Array.from({ length: maxFloors }, (_, i) => i + 1);

		return floors.flatMap((i) => {
			const flats = Array.from({ length: 4 }, (_, i) => i + 1);
			return flats.flatMap((j) => ({
				id: `${b}-${i * 100 + j}`,
				building: b,
				flatNumber: i * 100 + j,
			}));
		});
	});
	await db.insert(flats).values(records).onConflictDoNothing();
	console.log(`Successfully seeded Flats ${records.length} records.`);
}

async function seedUsers() {
	const records: DBUser[] = await read("users.json");
	await db.insert(users).values(records).onConflictDoNothing();
	console.log(`Successfully seeded Users ${records.length} records.`);
}

async function seedMembers() {
	const records: DBMember[] = await read("members.json");
	await db.insert(committeeMembers).values(records).onConflictDoNothing();
	console.log(`Successfully seeded Members ${records.length} records.`);
}

async function seedResidents() {
	const records: DBResident[] = await read("residents.json");
	await db.insert(residents).values(records).onConflictDoNothing();
	console.log(`Successfully seeded Residents ${records.length} records.`);
}

async function seedTxns() {
	const records: DBTxn[] = await read("txns.json");
	await db
		.insert(transactions)
		.values(
			records.map((t) => ({
				...t,
				amountPaise: t.amountPaise * 100,
				date: new Date(Number(t.date)),
				createdAt: new Date(),
				updatedAt: new Date(),
				isSelfFunded: false,
			})),
		)
		.onConflictDoNothing();
	console.log(`Successfully seeded Txns ${records.length} records.`);
}

async function updateTxns() {
	const records: DBTxn[] = await read("txns.json");
	const sqlChunks: SQL[] = [sql`(case`];
	const ids: string[] = [];

	for (const { id, isCashTxn } of records) {
		sqlChunks.push(sql`when ${transactions.id} = ${id} then ${isCashTxn}`);
		ids.push(id);
	}
	sqlChunks.push(sql`end)`);
	await db
		.update(transactions)
		.set({ isCashTxn: sql.join(sqlChunks, sql.raw(" ")) })
		.where(inArray(transactions.id, ids));
	console.log(`Successfully updated Txns ${records.length} records.`);
}

async function updateDonations() {
	const records: DBDonation[] = await read("donations.json");
	const sqlChunks: SQL[] = [sql`(case`];
	const sqlChunks1: SQL[] = [sql`(case`];
	const ids: string[] = [];

	for (const { txnId, isConfirmed } of records) {
		sqlChunks.push(sql`when ${donations.txnId} = ${txnId} then ${isConfirmed}`);
		ids.push(txnId);
	}
	for (const { txnId, isExternal } of records) {
		sqlChunks1.push(sql`when ${donations.txnId} = ${txnId} then ${isExternal}`);
	}
	sqlChunks.push(sql`end)`);
	sqlChunks1.push(sql`end)`);

	await db
		.update(donations)
		.set({
			isConfirmed: sql.join(sqlChunks, sql.raw(" ")),
			isExternal: sql.join(sqlChunks1, sql.raw(" ")),
		})
		.where(inArray(donations.txnId, ids));
	console.log(`Successfully updated Donations ${records.length} records.`);
}

async function updateItems() {
	const records: DBDonationItem[] = await read("donation_items.json");
	const sqlChunks: SQL[] = [sql`(case`];
	const ids: string[] = [];

	for (const { id, isAvailable } of records) {
		sqlChunks.push(sql`when ${donationItems.id} = ${id} then ${isAvailable}`);
		ids.push(id);
	}
	sqlChunks.push(sql`end)`);

	await db
		.update(donationItems)
		.set({
			isAvailable: sql.join(sqlChunks, sql.raw(" ")),
		})
		.where(inArray(donationItems.id, ids));
	console.log(`Successfully updated Donation Items ${records.length} records.`);
}

async function seedItems() {
	const records: DBDonationItem[] = await read("donation_items.json");
	await db
		.insert(donationItems)
		.values(
			records.map((t) => ({
				...t,
				committee: t.committee.toLowerCase(),
				quantity: t.quantity * 100,
				pricePaise: t.pricePaise * 100,
				amountPaise: t.amountPaise * 100,
				bookedQty: t.bookedQty * 100,
				bookedAmtPaise: t.bookedAmtPaise * 100,
			})),
		)
		.onConflictDoNothing();
	console.log(`Successfully seeded Items ${records.length} records.`);
}

async function seedDonations() {
	const records: DBDonation[] = await read("donations.json");
	await db
		.insert(donations)
		.values(
			records.map((d) => (d.type === "item" ? { ...d, type: "items" } : d)),
		)
		.onConflictDoNothing();
	console.log(`Successfully seeded Donations ${records.length} records.`);
}

async function seedBookings() {
	const records: DBBooking[] = await read("bookings.json");
	await db
		.insert(donationItemBookings)
		.values(
			records.map((t) => ({
				...t,
				quantity: t.quantity * 100,
				amountPaise: t.amountPaise * 100,
			})),
		)
		.onConflictDoNothing();
	console.log(`Successfully seeded Bookings ${records.length} records.`);
}

async function seed() {
	try {
		console.log("Started Seeding...");
		// await seedConfig();
		// await seedFlats();
		// await seedUsers();
		// await seedMembers();
		// await seedResidents();
		// await seedTxns();
		// await seedDonations();
		// await seedItems();
		// await seedBookings();
		// await updateTxns();
		// await updateDonations();
		await updateItems();
	} catch (error) {
		console.error("Error seeding database:", error);
		process.exit(1);
	}
}

seed();
