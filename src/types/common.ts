import type { ResultSet } from "@libsql/client";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import type { SQLiteTransaction } from "drizzle-orm/sqlite-core";
import type { db } from "#/db";
import type * as schema from "#/db/schema";

export type DbConnection =
	| SQLiteTransaction<
			"async",
			ResultSet,
			typeof schema,
			ExtractTablesWithRelations<typeof schema>
	  >
	| typeof db;

export type SelectOption = {
	label: string;
	value: string | undefined;
};

export type PageMeta = {
	total: number;
	totalAmt: number;
	page: number;
	pageSize: number;
	totalPages: number;
};
