import { config } from "dotenv";
import { createDb } from "./client";
import { todos } from "./schema";

config({ quiet: true });

async function main() {
  const db = createDb();

  await db.delete(todos);
  await db.insert(todos).values([
    { title: "Read the Next.js 16 docs", completed: true },
    {
      title: "Add a second resource",
      description: "Copy lib/todos and app/(main)/todos as a starting point.",
    },
    { title: "Swap SQLite for Postgres when ready" },
  ]);

  console.log("Seeded todos.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
