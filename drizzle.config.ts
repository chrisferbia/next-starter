import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";
import { getEnv } from "./lib/env";

config({ quiet: true });
const env = getEnv();

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: env.DIRECT_URL ?? env.DATABASE_URL,
  },
  strict: true,
  verbose: true,
});
