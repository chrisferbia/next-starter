import Form from "next/form";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import type { TodoCounts } from "@/lib/todos/types";
import { todosHref } from "@/lib/todos/urls";
import { TODO_FILTERS, type TodoQuery } from "@/lib/todos/validation";
import { cn } from "@/lib/utils";

const labels = {
  all: "All",
  active: "Active",
  completed: "Completed",
} as const;

export function TodoToolbar({
  query,
  counts,
}: {
  query: TodoQuery;
  counts: TodoCounts;
}) {
  const countFor = {
    all: counts.total,
    active: counts.active,
    completed: counts.completed,
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Filter todos" className="flex gap-1">
        {TODO_FILTERS.map((filter) => (
          <Link
            key={filter}
            href={todosHref({ ...query, filter, page: 1 })}
            aria-current={query.filter === filter ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm transition-colors",
              query.filter === filter
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800",
            )}
          >
            {labels[filter]}{" "}
            <span className="opacity-60">{countFor[filter]}</span>
          </Link>
        ))}
      </nav>

      {/* GET form: navigates to /todos?q=…, which starts again at page 1. */}
      <Form action="/todos" className="sm:w-60" role="search">
        {query.filter !== "all" && (
          <input type="hidden" name="filter" value={query.filter} />
        )}
        <label htmlFor="todo-search" className="sr-only">
          Search todos
        </label>
        <Input
          id="todo-search"
          key={query.q}
          type="search"
          name="q"
          placeholder="Search…"
          defaultValue={query.q}
          className="h-9"
        />
      </Form>
    </div>
  );
}
