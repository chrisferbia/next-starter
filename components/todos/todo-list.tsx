"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import {
  clearCompletedTodos,
  deleteTodo,
  toggleTodo,
} from "@/lib/todos/actions";
import type { ActionResult, Todo, TodoCounts } from "@/lib/todos/types";
import type { TodoFilter } from "@/lib/todos/validation";
import { cn } from "@/lib/utils";

type OptimisticAction =
  | { type: "toggle"; id: number; completed: boolean }
  | { type: "delete"; id: number }
  | { type: "clear-completed" };

function reducer(todos: Todo[], action: OptimisticAction): Todo[] {
  switch (action.type) {
    case "toggle":
      return todos.map((todo) =>
        todo.id === action.id ? { ...todo, completed: action.completed } : todo,
      );
    case "delete":
      return todos.filter((todo) => todo.id !== action.id);
    case "clear-completed":
      return todos.filter((todo) => !todo.completed);
  }
}

function matchesFilter(todo: Todo, filter: TodoFilter) {
  if (filter === "active") return !todo.completed;
  if (filter === "completed") return todo.completed;
  return true;
}

export function TodoList({
  todos,
  counts,
  filter,
}: {
  todos: Todo[];
  counts: TodoCounts;
  filter: TodoFilter;
}) {
  const [optimisticTodos, applyOptimistic] = useOptimistic(todos, reducer);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: OptimisticAction, mutate: () => Promise<ActionResult>) {
    setError(null);
    startTransition(async () => {
      applyOptimistic(action);
      const result = await mutate();
      // On failure the optimistic state is discarded when the transition ends.
      if (!result.ok) setError(result.message);
    });
  }

  const visible = optimisticTodos.filter((todo) => matchesFilter(todo, filter));

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p
          role="alert"
          className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 px-4 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          No todos here.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {visible.map((todo) => (
            <li key={todo.id} className="flex items-start gap-3 px-4 py-3">
              <input
                type="checkbox"
                className="mt-1 size-4 accent-zinc-900 dark:accent-zinc-100"
                checked={todo.completed}
                aria-label={`Mark "${todo.title}" as ${todo.completed ? "active" : "completed"}`}
                onChange={(event) => {
                  const completed = event.target.checked;
                  run({ type: "toggle", id: todo.id, completed }, () =>
                    toggleTodo(todo.id, completed),
                  );
                }}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "break-words text-sm",
                    todo.completed && "text-zinc-400 line-through",
                  )}
                >
                  {todo.title}
                </p>
                {todo.description && (
                  <p className="mt-0.5 break-words text-sm text-zinc-500">
                    {todo.description}
                  </p>
                )}
              </div>
              <Link
                href={`/todos/${todo.id}/edit`}
                className={buttonClasses("ghost", "sm")}
              >
                Edit
              </Link>
              <Button
                variant="danger"
                size="sm"
                onClick={() =>
                  run({ type: "delete", id: todo.id }, () => deleteTodo(todo.id))
                }
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>
          {counts.active} {counts.active === 1 ? "item" : "items"} left
        </span>
        {counts.completed > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              run({ type: "clear-completed" }, () => clearCompletedTodos())
            }
          >
            Clear completed ({counts.completed})
          </Button>
        )}
      </div>
    </div>
  );
}
