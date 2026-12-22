import { updateTag } from "next/cache";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { db, todos } from "@/lib/db";
import {
  clearCompletedTodos,
  createTodo,
  deleteTodo,
  toggleTodo,
  updateTodo,
} from "./actions";
import type { TodoFormState } from "./types";

const idle: TodoFormState = { status: "idle" };
const MISSING_ID = 2_147_483_647;

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

async function addTodo(values: Partial<typeof todos.$inferInsert> = {}) {
  const [todo] = await db
    .insert(todos)
    .values({ title: "Original", ...values })
    .returning();
  return todo;
}

const allTodos = () => db.select().from(todos).orderBy(todos.id);

describe("createTodo", () => {
  test("saves the todo and refreshes the list", async () => {
    const state = await createTodo(idle, form({ title: " Buy milk " }));

    expect(state.status).toBe("success");
    expect(await allTodos()).toMatchObject([
      { title: "Buy milk", description: null, completed: false },
    ]);
    expect(updateTag).toHaveBeenCalledWith("todos");
  });

  test("returns a field error and saves nothing for a blank title", async () => {
    const state = await createTodo(idle, form({ title: "   " }));

    expect(state.status).toBe("error");
    expect(state.fieldErrors?.title).toEqual(["Title is required."]);
    expect(await allTodos()).toEqual([]);
    expect(updateTag).not.toHaveBeenCalled();
  });
});

describe("updateTodo", () => {
  test("saves changes to that todo only, then returns to the list", async () => {
    const todo = await addTodo();
    await addTodo({ title: "Untouched" });

    await expect(
      updateTodo(
        todo.id,
        idle,
        form({ title: "Changed", description: "Note" }),
      ),
    ).rejects.toThrow("REDIRECT /todos");

    expect(await allTodos()).toMatchObject([
      { title: "Changed", description: "Note" },
      { title: "Untouched" },
    ]);
    expect(updateTag).toHaveBeenCalledWith("todos");
  });

  test("keeps what the user typed when the input is invalid", async () => {
    const todo = await addTodo();
    const state = await updateTodo(
      todo.id,
      idle,
      form({ title: "", description: "Keep me" }),
    );

    expect(state.status).toBe("error");
    expect(state.values?.description).toBe("Keep me");
    expect(await allTodos()).toMatchObject([{ title: "Original" }]);
  });

  test("reports a todo that no longer exists", async () => {
    const state = await updateTodo(
      MISSING_ID,
      idle,
      form({ title: "Changed" }),
    );

    expect(state).toMatchObject({
      status: "error",
      message: "Todo no longer exists.",
    });
  });
});

describe("toggleTodo", () => {
  test("marks only that todo as completed", async () => {
    const todo = await addTodo();
    await addTodo({ title: "Untouched" });

    expect(await toggleTodo(todo.id, true)).toEqual({ ok: true });
    expect((await allTodos()).map((t) => t.completed)).toEqual([true, false]);
    expect(updateTag).toHaveBeenCalledWith("todos");
  });

  test("reports a todo that no longer exists and refreshes the list", async () => {
    expect(await toggleTodo(MISSING_ID, true)).toEqual({
      ok: false,
      message: "Todo no longer exists.",
    });
    expect(updateTag).toHaveBeenCalledWith("todos");
  });

  test("rejects values that are not the expected type", async () => {
    const todo = await addTodo();
    // Anyone can send any value to a Server Action.
    const result = await toggleTodo(todo.id, "yes" as unknown as boolean);

    expect(result.ok).toBe(false);
    expect((await allTodos())[0].completed).toBe(false);
  });
});

test("deleteTodo removes only that todo", async () => {
  const todo = await addTodo();
  await addTodo({ title: "Untouched" });

  expect(await deleteTodo(todo.id)).toEqual({ ok: true });
  expect(await allTodos()).toMatchObject([{ title: "Untouched" }]);
  expect(updateTag).toHaveBeenCalledWith("todos");
});

test("deleteTodo succeeds when the todo is already gone", async () => {
  expect(await deleteTodo(MISSING_ID)).toEqual({ ok: true });
});

test("clearCompletedTodos keeps active todos", async () => {
  await addTodo({ title: "Done", completed: true });
  await addTodo({ title: "Active" });

  expect(await clearCompletedTodos()).toEqual({ ok: true });
  expect(await allTodos()).toMatchObject([{ title: "Active" }]);
  expect(updateTag).toHaveBeenCalledWith("todos");
});

test("edit and delete reject an invalid id", async () => {
  await addTodo();

  expect(await updateTodo(-1, idle, form({ title: "Changed" }))).toMatchObject({
    status: "error",
    message: "Invalid todo.",
  });
  expect((await deleteTodo(Number.NaN)).ok).toBe(false);
  expect(await allTodos()).toMatchObject([{ title: "Original" }]);
});

describe("when the database fails", () => {
  beforeEach(() => {
    const fail = () => {
      throw new Error("connection to secret-host lost");
    };
    vi.spyOn(db, "insert").mockImplementation(fail);
    vi.spyOn(db, "update").mockImplementation(fail);
    vi.spyOn(db, "delete").mockImplementation(fail);
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("forms return a friendly error and keep what the user typed", async () => {
    const values = { title: "Buy milk", description: "Two" };

    expect(await createTodo(idle, form(values))).toEqual({
      status: "error",
      message: "Could not create todo.",
      values,
    });
    expect(await updateTodo(1, idle, form(values))).toEqual({
      status: "error",
      message: "Could not save todo.",
      values,
    });
  });

  test("other actions return a friendly error", async () => {
    expect([
      await toggleTodo(1, true),
      await deleteTodo(1),
      await clearCompletedTodos(),
    ]).toEqual([
      { ok: false, message: "Could not update todo." },
      { ok: false, message: "Could not delete todo." },
      { ok: false, message: "Could not clear completed todos." },
    ]);
    expect(updateTag).not.toHaveBeenCalled();
  });
});
