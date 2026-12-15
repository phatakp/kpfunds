import { createSelectSchema } from "drizzle-zod";
import { config } from "#/db/schema";

export const ConfigSchema = createSelectSchema(config);
