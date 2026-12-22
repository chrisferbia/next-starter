export function TodoListSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading todos"
      className="flex flex-col gap-3"
    >
      <div className="h-9 w-64 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
      <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="size-4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 flex-1 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
