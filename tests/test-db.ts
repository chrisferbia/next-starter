import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { todos } from "../lib/db/schema";

// Tests delete data, so they never use DATABASE_URL. Each suite gets its own
// database on the local Docker server, separate from your development data.
const SERVER_URL =
  process.env.TEST_DATABASE_SERVER_URL ??
  "postgresql://postgres:postgres@127.0.0.1:5433";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

function databaseUrl(name: string) {
  const url = new URL(SERVER_URL);
  if (!LOCAL_HOSTS.includes(url.hostname)) {
    throw new Error("Refusing to run tests: the database server is not local.");
  }
  url.pathname = `/${name}`;
  return url.toString();
}

export const UNIT_DATABASE_URL = databaseUrl("next_starter_unit_test");
export const E2E_DATABASE_URL = databaseUrl("next_starter_e2e_test");

/** Creates the database if needed, applies migrations and empties it. */
export async function prepareTestDatabase(url: string) {
  const name = new URL(url).pathname.slice(1);
  const admin = postgres(databaseUrl("postgres"), { max: 1 });

  try {
    const existing =
      await admin`select 1 from pg_database where datname = ${name}`;
    if (existing.length === 0) await admin`create database ${admin(name)}`;
  } catch (error) {
    throw new Error(
      "Could not reach the test database. Is it running? Try `npm run db:start`.",
      { cause: error },
    );
  } finally {
    await admin.end();
  }

  const client = postgres(url, { max: 1, onnotice: () => {} });
  try {
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: "./drizzle" });
    await db.delete(todos);
  } finally {
    await client.end();
  }
}
