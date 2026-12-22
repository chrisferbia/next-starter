import { beforeEach, describe, expect, test } from "vitest";
import { db, todos } from "@/lib/db";
import { getTodo, getTodoCounts, getTodos, TODOS_PER_PAGE } from "./queries";
import type { TodoQuery } from "./validation";

beforeEach(async () => {
  await db
    .insert(todos)
    .values([
      { title: "Buy milk" },
      { title: "Buy bread", completed: true },
      { title: "Call mom" },
    ]);
});

const titles = async (query: Omit<TodoQuery, "page">) =>
  (await getTodos({ ...query, page: 1 })).items.map((todo) => todo.title);

test("lists active todos first, newest first", async () => {
  expect(await titles({ filter: "all", q: "" })).toEqual([
    "Call mom",
    "Buy milk",
    "Buy bread",
  ]);
});

test("filters by status", async () => {
  expect(await titles({ filter: "active", q: "" })).toEqual([
    "Call mom",
    "Buy milk",
  ]);
  expect(await titles({ filter: "completed", q: "" })).toEqual(["Buy bread"]);
});

test("search ignores case and combines with the filter", async () => {
  expect(await titles({ filter: "all", q: "BUY" })).toEqual([
    "Buy milk",
    "Buy bread",
  ]);
  expect(await titles({ filter: "active", q: "BUY" })).toEqual(["Buy milk"]);
});

test("search treats %, _ and \\ as ordinary characters", async () => {
  await db
    .insert(todos)
    .values([
      { title: "Save 50% today" },
      { title: "Rename my_file" },
      { title: "Open C:\\temp" },
    ]);

  expect(await titles({ filter: "all", q: "%" })).toEqual(["Save 50% today"]);
  expect(await titles({ filter: "all", q: "_" })).toEqual(["Rename my_file"]);
  expect(await titles({ filter: "all", q: "\\" })).toEqual(["Open C:\\temp"]);
});

describe("pages", () => {
  const all = { filter: "all", q: "" } as const;

  beforeEach(async () => {
    await db.delete(todos);
    await db.insert(todos).values(
      Array.from({ length: TODOS_PER_PAGE + 2 }, (_, i) => ({
        title: `Todo ${i + 1}`,
      })),
    );
  });

  test("splits todos into pages without gaps or repeats", async () => {
    const first = await getTodos({ ...all, page: 1 });
    const second = await getTodos({ ...all, page: 2 });

    expect(first).toMatchObject({ page: 1, pageCount: 2 });
    expect(first.items).toHaveLength(TODOS_PER_PAGE);
    expect(second.items.map((todo) => todo.title)).toEqual([
      "Todo 2",
      "Todo 1",
    ]);

    const ids = [...first.items, ...second.items].map((todo) => todo.id);
    expect(new Set(ids).size).toBe(TODOS_PER_PAGE + 2);
  });

  test("shows the last page when asked for one past the end", async () => {
    const result = await getTodos({ ...all, page: 99 });
    expect(result.page).toBe(2);
    expect(result.items).toHaveLength(2);
  });

  test("counts only the pages that match the search", async () => {
    // Matches 2, 12.
    const result = await getTodos({ filter: "all", q: "2", page: 1 });
    expect(result.pageCount).toBe(1);
    expect(result.items).toHaveLength(2);
  });

  test("an empty list is one empty page", async () => {
    const result = await getTodos({ filter: "completed", q: "", page: 1 });
    expect(result).toEqual({ items: [], page: 1, pageCount: 1 });
  });
});

test("counts todos by status", async () => {
  expect(await getTodoCounts()).toEqual({ total: 3, active: 2, completed: 1 });
});

test("counts are zero for an empty table", async () => {
  await db.delete(todos);
  expect(await getTodoCounts()).toEqual({ total: 0, active: 0, completed: 0 });
});

test("returns null for a todo that does not exist", async () => {
  expect(await getTodo(2_147_483_647)).toBeNull();
});
