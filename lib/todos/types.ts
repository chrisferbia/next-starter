import type { Todo } from "@/lib/db/schema";

export type { Todo };

export type TodoFormFields = "title" | "description";

/** State returned by form actions used with `useActionState`. */
export type TodoFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<TodoFormFields, string[]>>;
  values?: Partial<Record<TodoFormFields, string>>;
};

/** Result returned by non-form actions (toggle, delete, ...). */
export type ActionResult = { ok: true } | { ok: false; message: string };

export type TodoPage = { items: Todo[]; page: number; pageCount: number };

export type TodoCounts = { total: number; active: number; completed: number };
