import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "../env";
import * as schema from "./schema";

/**
 * Creates a Drizzle instance. Kept free of `server-only` so scripts
 * (such as the seed) can reuse it outside of Next.js.
 */
export function createDb(url = getEnv().DATABASE_URL) {
  // Supabase's transaction pooler does not support prepared statements.
  const client = postgres(url, { prepare: false });

  return drizzle(client, { schema });
}

export type Database = ReturnType<typeof createDb>;
