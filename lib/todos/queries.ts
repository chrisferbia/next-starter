import "server-only";

import { and, count, desc, eq, ilike } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, todos } from "@/lib/db";
import type { TodoQuery } from "./validation";
import type { TodoCounts, TodoPage } from "./types";

export const TODOS_PER_PAGE = 10;

/** Cache tag shared by every todo read. Mutations call `updateTag(TODOS_TAG)`. */
export const TODOS_TAG = "todos";

/** Makes `%`, `_` and `\` match themselves instead of acting as wildcards. */
function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, "\\$&");
}

/**
 * Returns one page of todos. A page past the end gives the last page, for
 * example after deleting the only todo on it.
 */
export async function getTodos({
  filter,
  q,
  page: requestedPage,
}: TodoQuery): Promise<TodoPage> {
  "use cache";
  cacheTag(TODOS_TAG);
  cacheLife("minutes");

  const where = and(
    filter === "active" ? eq(todos.completed, false) : undefined,
    filter === "completed" ? eq(todos.completed, true) : undefined,
    q ? ilike(todos.title, `%${escapeLike(q)}%`) : undefined,
  );

  const matching = await db.$count(todos, where);
  const pageCount = Math.max(1, Math.ceil(matching / TODOS_PER_PAGE));
  const page = Math.min(requestedPage, pageCount);

  const items = await db
    .select()
    .from(todos)
    .where(where)
    .orderBy(todos.completed, desc(todos.createdAt), desc(todos.id))
    .limit(TODOS_PER_PAGE)
    .offset((page - 1) * TODOS_PER_PAGE);

  return { items, page, pageCount };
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
      completed: db.$count(todos, eq(todos.completed, true)),
    })
    .from(todos);

  const total = row?.total ?? 0;
  const completed = Number(row?.completed ?? 0);
  return { total, completed, active: total - completed };
}
