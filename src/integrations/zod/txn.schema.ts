import { createSelectSchema } from "drizzle-zod";
import { transactions } from "#/db/schema";

export const TxnSchema = createSelectSchema(transactions);
