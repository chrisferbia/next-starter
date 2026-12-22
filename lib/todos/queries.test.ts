import { beforeEach, expect, test } from "vitest";
import { db, todos } from "@/lib/db";
import { getTodo, getTodoCounts, getTodos } from "./queries";

beforeEach(async () => {
  await db
    .insert(todos)
    .values([
      { title: "Buy milk" },
      { title: "Buy bread", completed: true },
      { title: "Call mom" },
    ]);
});

const titles = async (query: Parameters<typeof getTodos>[0]) =>
  (await getTodos(query)).map((todo) => todo.title);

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
