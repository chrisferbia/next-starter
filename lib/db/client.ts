import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Creates a Drizzle instance. Kept free of `server-only` so scripts
 * (such as the seed) can reuse it outside of Next.js.
 */
export function createDb(url = process.env.DATABASE_URL) {
  if (!url) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  }

  // Supabase's transaction pooler does not support prepared statements.
  const client = postgres(url, { prepare: false });

  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDb>;
