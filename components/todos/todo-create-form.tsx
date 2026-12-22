"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, Input } from "@/components/ui/input";
import { createTodo } from "@/lib/todos/actions";
import type { TodoFormState } from "@/lib/todos/types";

const initialState: TodoFormState = { status: "idle" };

export function TodoCreateForm() {
  const [state, formAction, pending] = useActionState(createTodo, initialState);
  const titleError = state.fieldErrors?.title;

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex gap-2">
        <label htmlFor="new-todo-title" className="sr-only">
          New todo
        </label>
        <Input
          id="new-todo-title"
          name="title"
          placeholder="What needs to be done?"
          autoComplete="off"
          maxLength={200}
          required
          defaultValue={state.values?.title}
          aria-invalid={titleError ? true : undefined}
          aria-describedby={titleError ? "new-todo-title-error" : undefined}
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add"}
        </Button>
      </div>
      <FieldError id="new-todo-title-error" errors={titleError} />
      {state.status === "error" && !titleError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}
      {/* The new todo may be on another page or hidden by the filter. */}
      <p role="status" className="text-sm text-zinc-500 empty:hidden">
        {state.status === "success" && !pending ? state.message : null}
      </p>
    </form>
  );
}
