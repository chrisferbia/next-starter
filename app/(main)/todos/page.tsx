import { Suspense } from "react";
import { TodoCreateForm } from "@/components/todos/todo-create-form";
import { TodoList } from "@/components/todos/todo-list";
import { TodoListSkeleton } from "@/components/todos/todo-skeleton";
import { TodoToolbar } from "@/components/todos/todo-toolbar";
import { Pagination } from "@/components/ui/pagination";
import { getTodoCounts, getTodos } from "@/lib/todos/queries";
import { todosHref } from "@/lib/todos/urls";
import { todoSearchParamsSchema } from "@/lib/todos/validation";

export default function TodosPage({ searchParams }: PageProps<"/todos">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Todos</h1>
      <TodoCreateForm />
      {/* searchParams is request data: stream it behind Suspense so the rest
          of the page stays in the prerendered static shell. */}
      <Suspense fallback={<TodoListSkeleton />}>
        <TodoResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TodoResults({
  searchParams,
}: {
  searchParams: PageProps<"/todos">["searchParams"];
}) {
  const query = todoSearchParamsSchema.parse(await searchParams);
  const [result, counts] = await Promise.all([
    getTodos(query),
    getTodoCounts(),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <TodoToolbar query={query} counts={counts} />
      <TodoList todos={result.items} counts={counts} filter={query.filter} />
      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        hrefFor={(page) => todosHref({ ...query, page })}
      />
    </div>
  );
}
