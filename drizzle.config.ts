import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });
config({ path: ".env" });

const databaseUrl = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!databaseUrl) {
    throw new Error("Missing TURSO_DATABASE_URL in environment configuration");
}

if (!authToken) {
    throw new Error("Missing TURSO_AUTH_TOKEN in environment configuration");
}

export default defineConfig({
    schema: "./src/db/schema.ts",
    out: "./drizzle",
    dialect: "turso",
    dbCredentials: {
        url: databaseUrl,
        authToken,
    },
    strict: true,
    verbose: true,
});
