import type { TodoQuery } from "./validation";

/** Builds a link to the todo list, leaving default values out of the URL. */
export function todosHref({ filter, q, page }: TodoQuery) {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("filter", filter);
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/todos?${search}` : "/todos";
}
