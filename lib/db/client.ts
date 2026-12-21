import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * Creates a Drizzle instance. Kept free of `server-only` so scripts
 * (seed, migrations) can reuse it outside of Next.js.
 */
export function createDb(client?: Client) {
  const libsql =
    client ??
    createClient({
      url: process.env.DATABASE_URL ?? "file:local.db",
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    });

  return drizzle(libsql, { schema });
}

export type Database = ReturnType<typeof createDb>;
