"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, todos } from "@/lib/db";
import { TODOS_TAG } from "./queries";
import type { ActionResult, TodoFormState } from "./types";
import { todoFormSchema, todoIdSchema } from "./validation";

// Server Actions are public POST endpoints: validate every input here,
// and add authentication/authorization checks when you add auth.

function readForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
  };
}

function invalid(
  error: z.ZodError<z.input<typeof todoFormSchema>>,
  values: ReturnType<typeof readForm>,
): TodoFormState {
  return {
    status: "error",
    message: "Please fix the errors below.",
    fieldErrors: z.flattenError(error).fieldErrors,
    values,
  };
}

export async function createTodo(
  _prevState: TodoFormState,
  formData: FormData,
): Promise<TodoFormState> {
  const values = readForm(formData);
  const parsed = todoFormSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);

  try {
    await db.insert(todos).values(parsed.data);
  } catch (error) {
    console.error("createTodo failed", error);
    return { status: "error", message: "Could not create todo.", values };
  }

  updateTag(TODOS_TAG);
  return { status: "success", message: "Todo added." };
}

export async function updateTodo(
  id: number,
  _prevState: TodoFormState,
  formData: FormData,
): Promise<TodoFormState> {
  const values = readForm(formData);
  const parsedId = todoIdSchema.safeParse(id);
  if (!parsedId.success) {
    return { status: "error", message: "Invalid todo.", values };
  }

  const parsed = todoFormSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);

  try {
    const updated = await db
      .update(todos)
      .set(parsed.data)
      .where(eq(todos.id, parsedId.data))
      .returning({ id: todos.id });

    if (updated.length === 0) {
      return { status: "error", message: "Todo no longer exists.", values };
    }
  } catch (error) {
    console.error("updateTodo failed", error);
    return { status: "error", message: "Could not save todo.", values };
  }

  updateTag(TODOS_TAG);
  redirect("/todos");
}

export async function toggleTodo(
  id: number,
  completed: boolean,
): Promise<ActionResult> {
  const parsed = z
    .object({ id: todoIdSchema, completed: z.boolean() })
    .safeParse({ id, completed });
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  let updated: { id: number }[];
  try {
    updated = await db
      .update(todos)
      .set({ completed: parsed.data.completed })
      .where(eq(todos.id, parsed.data.id))
      .returning({ id: todos.id });
  } catch (error) {
    console.error("toggleTodo failed", error);
    return { ok: false, message: "Could not update todo." };
  }

  // Also refresh when nothing matched, so the missing todo leaves the list.
  updateTag(TODOS_TAG);
  return updated.length > 0
    ? { ok: true }
    : { ok: false, message: "Todo no longer exists." };
}

export async function deleteTodo(id: number): Promise<ActionResult> {
  const parsed = todoIdSchema.safeParse(id);
  if (!parsed.success) return { ok: false, message: "Invalid request." };

  try {
    await db.delete(todos).where(eq(todos.id, parsed.data));
  } catch (error) {
    console.error("deleteTodo failed", error);
    return { ok: false, message: "Could not delete todo." };
  }

  updateTag(TODOS_TAG);
  return { ok: true };
}

export async function clearCompletedTodos(): Promise<ActionResult> {
  try {
    await db.delete(todos).where(eq(todos.completed, true));
  } catch (error) {
    console.error("clearCompletedTodos failed", error);
    return { ok: false, message: "Could not clear completed todos." };
  }

  updateTag(TODOS_TAG);
  return { ok: true };
}
