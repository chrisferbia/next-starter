import Form from "next/form";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import type { TodoCounts } from "@/lib/todos/types";
import { TODO_FILTERS, type TodoQuery } from "@/lib/todos/validation";
import { cn } from "@/lib/utils";

const labels = {
  all: "All",
  active: "Active",
  completed: "Completed",
} as const;

function href(query: TodoQuery) {
  const params = new URLSearchParams();
  if (query.filter !== "all") params.set("filter", query.filter);
  if (query.q) params.set("q", query.q);
  const search = params.toString();
  return search ? `/todos?${search}` : "/todos";
}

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
            href={href({ ...query, filter })}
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

      {/* GET form: navigates to /todos?q=… with client-side navigation. */}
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
