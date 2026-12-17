import { createSelectSchema } from "drizzle-zod";
import { config, residents } from "#/db/schema";

export const ConfigSchema = createSelectSchema(config);
export const ResidentSchema = createSelectSchema(residents);
