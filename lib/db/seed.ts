import { config } from "dotenv";
import { getEnv } from "../env";
import { createDb } from "./client";
import { todos } from "./schema";

config({ quiet: true });

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

async function main() {
  // Seeding deletes every todo first, so never run it on a remote database.
  const { hostname } = new URL(getEnv().DATABASE_URL);
  if (!LOCAL_HOSTS.includes(hostname)) {
    throw new Error("Refusing to seed: DATABASE_URL is not a local database.");
  }

  const db = createDb();

  try {
    await db.delete(todos);
    await db.insert(todos).values([
      { title: "Read the Next.js 16 docs", completed: true },
      {
        title: "Add a second resource",
        description: "Copy lib/todos and app/(main)/todos as a starting point.",
      },
      { title: "Connect to Supabase when ready" },
    ]);
    console.log("Seeded todos.");
  } finally {
    await db.$client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
