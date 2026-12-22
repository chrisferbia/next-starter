import { updateTag } from "next/cache";
import { describe, expect, test } from "vitest";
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
});

test("clearCompletedTodos keeps active todos", async () => {
  await addTodo({ title: "Done", completed: true });
  await addTodo({ title: "Active" });

  expect(await clearCompletedTodos()).toEqual({ ok: true });
  expect(await allTodos()).toMatchObject([{ title: "Active" }]);
});
