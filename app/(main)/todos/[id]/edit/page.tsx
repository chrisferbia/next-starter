import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TodoEditForm } from "@/components/todos/todo-edit-form";
import { getTodo } from "@/lib/todos/queries";
import { todoIdSchema } from "@/lib/todos/validation";

export const metadata: Metadata = { title: "Edit todo" };

export default function EditTodoPage({
  params,
}: PageProps<"/todos/[id]/edit">) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/todos" className="text-sm text-zinc-500 hover:underline">
          ← Back to todos
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Edit todo
        </h1>
      </div>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        }
      >
        <EditTodo params={params} />
      </Suspense>
    </div>
  );
}

async function EditTodo({
  params,
}: {
  params: PageProps<"/todos/[id]/edit">["params"];
}) {
  const id = todoIdSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const todo = await getTodo(id.data);
  if (!todo) notFound();

  return <TodoEditForm todo={todo} />;
}
