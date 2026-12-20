CREATE TABLE `committee_members` (
	`committee` text NOT NULL,
	`user_id` text NOT NULL,
	`is_active` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	PRIMARY KEY(`user_id`, `committee`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "member_committee_check" CHECK("committee" IN ('cultural', 'temple'))
);
--> statement-breakpoint
CREATE TABLE `config` (
	`id` integer PRIMARY KEY NOT NULL,
	`active_year` integer NOT NULL,
	`is_annadaan_active` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE `donation_item_bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`donation_id` text NOT NULL,
	`item_id` text NOT NULL,
	`quantity` integer DEFAULT 0 NOT NULL,
	`amount` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`donation_id`) REFERENCES `donations`(`txn_id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`item_id`) REFERENCES `donation_items`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "donation_booking_quantity_positive" CHECK("donation_item_bookings"."quantity" >= 0),
	CONSTRAINT "donation_booking_unit_amount_positive" CHECK("donation_item_bookings"."amount" >= 0)
);
--> statement-breakpoint
CREATE INDEX `donation_booking_transaction_idx` ON `donation_item_bookings` (`donation_id`);--> statement-breakpoint
CREATE INDEX `donation_booking_item_idx` ON `donation_item_bookings` (`item_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `donation_booking_transaction_item_uq` ON `donation_item_bookings` (`donation_id`,`item_id`);--> statement-breakpoint
CREATE TABLE `donation_items` (
	`id` text PRIMARY KEY NOT NULL,
	`year` integer NOT NULL,
	`committee` text NOT NULL,
	`name` text NOT NULL,
	`quantity` integer DEFAULT 0 NOT NULL,
	`price` integer DEFAULT 0 NOT NULL,
	`amount` integer DEFAULT 0 NOT NULL,
	`booked_qty` integer DEFAULT 0 NOT NULL,
	`booked_amt` integer DEFAULT 0 NOT NULL,
	`is_available` integer DEFAULT true NOT NULL,
	CONSTRAINT "donation_item_amount_positive" CHECK("donation_items"."amount" >= 0),
	CONSTRAINT "donation_item_quantity_positive" CHECK("donation_items"."quantity" >= 0),
	CONSTRAINT "donation_item_committee_check" CHECK("committee" IN ('cultural', 'temple'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `donation_item_committee_name_uq` ON `donation_items` (`name`,`committee`,`year`);--> statement-breakpoint
CREATE INDEX `donation_item_committee_available_idx` ON `donation_items` (`committee`);--> statement-breakpoint
CREATE TABLE `donations` (
	`txn_id` text PRIMARY KEY NOT NULL,
	`type` text,
	`is_external` integer DEFAULT false NOT NULL,
	`is_confirmed` integer DEFAULT false NOT NULL,
	`resident_id` text,
	FOREIGN KEY (`txn_id`) REFERENCES `transactions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`resident_id`) REFERENCES `residents`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "donation_type_check" CHECK("type" IS NULL OR "type" IN ('annadaan', 'items'))
);
--> statement-breakpoint
CREATE INDEX `donation_type_idx` ON `donations` (`type`);--> statement-breakpoint
CREATE TABLE `flats` (
	`id` text PRIMARY KEY NOT NULL,
	`building` text NOT NULL,
	`flat_number` integer NOT NULL,
	CONSTRAINT "user_building_check" CHECK("building" IN ('A', 'B', 'C', 'D', 'E', 'F', 'G'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `flat_unique_idx` ON `flats` (`building`,`flat_number`);--> statement-breakpoint
CREATE TABLE `residents` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`flat_id` text NOT NULL,
	`is_owner` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`flat_id`) REFERENCES `flats`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`transfer_key` text,
	`year` integer NOT NULL,
	`description` text,
	`amount` integer NOT NULL,
	`date` integer NOT NULL,
	`committee` text NOT NULL,
	`txn_type` text NOT NULL,
	`is_cash_txn` integer DEFAULT false NOT NULL,
	`is_self_funded` integer DEFAULT false NOT NULL,
	`user_id` text NOT NULL,
	`logged_by` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`logged_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "transaction_committee_check" CHECK("committee" IN ('cultural', 'temple')),
	CONSTRAINT "transaction_type_check" CHECK("txn_type" IN ('donation', 'expense', 'transfer'))
);
--> statement-breakpoint
CREATE INDEX `transaction_committee_year_idx` ON `transactions` (`committee`,`year`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`image_url` text,
	`flat_id` text NOT NULL,
	`is_admin` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()*1000) NOT NULL,
	FOREIGN KEY (`flat_id`) REFERENCES `flats`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);