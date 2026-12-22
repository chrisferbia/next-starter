"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { FieldError, Input, Textarea } from "@/components/ui/input";
import { updateTodo } from "@/lib/todos/actions";
import type { Todo, TodoFormState } from "@/lib/todos/types";

const initialState: TodoFormState = { status: "idle" };

export function TodoEditForm({ todo }: { todo: Todo }) {
  const [state, formAction, pending] = useActionState(
    updateTodo.bind(null, todo.id),
    initialState,
  );
  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium">
          Title
        </label>
        <Input
          id="title"
          name="title"
          required
          maxLength={200}
          defaultValue={state.values?.title ?? todo.title}
          aria-invalid={errors?.title ? true : undefined}
          aria-describedby={errors?.title ? "title-error" : undefined}
        />
        <FieldError id="title-error" errors={errors?.title} />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium">
          Description <span className="text-zinc-500">(optional)</span>
        </label>
        <Textarea
          id="description"
          name="description"
          maxLength={1000}
          defaultValue={state.values?.description ?? todo.description ?? ""}
          aria-invalid={errors?.description ? true : undefined}
          aria-describedby={
            errors?.description ? "description-error" : undefined
          }
        />
        <FieldError id="description-error" errors={errors?.description} />
      </div>

      <div className="flex justify-end gap-2">
        <Link href="/todos" className={buttonClasses("secondary")}>
          Cancel
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
