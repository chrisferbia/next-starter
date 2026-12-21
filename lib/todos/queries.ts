import "server-only";

import { and, count, desc, eq, like, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, todos } from "@/lib/db";
import type { TodoQuery } from "./validation";
import type { TodoCounts } from "./types";

/** Cache tag shared by every todo read. Mutations call `updateTag(TODOS_TAG)`. */
export const TODOS_TAG = "todos";

export async function getTodos({ filter, q }: TodoQuery) {
  "use cache";
  cacheTag(TODOS_TAG);
  cacheLife("minutes");

  const conditions = [
    filter === "active" ? eq(todos.completed, false) : undefined,
    filter === "completed" ? eq(todos.completed, true) : undefined,
    q ? like(todos.title, `%${q}%`) : undefined,
  ];

  return db
    .select()
    .from(todos)
    .where(and(...conditions))
    .orderBy(todos.completed, desc(todos.createdAt), desc(todos.id));
}

export async function getTodo(id: number) {
  "use cache";
  cacheTag(TODOS_TAG);
  cacheLife("minutes");

  const [todo] = await db.select().from(todos).where(eq(todos.id, id));
  return todo ?? null;
}

export async function getTodoCounts(): Promise<TodoCounts> {
  "use cache";
  cacheTag(TODOS_TAG);
  cacheLife("minutes");

  const [row] = await db
    .select({
      total: count(),
      completed: sql<number>`coalesce(sum(${todos.completed}), 0)`,
    })
    .from(todos);

  const total = row?.total ?? 0;
  const completed = Number(row?.completed ?? 0);
  return { total, completed, active: total - completed };
}
