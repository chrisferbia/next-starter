import type { Todo } from "./types";
import type { TodoFilter } from "./validation";

export type OptimisticAction =
  | { type: "toggle"; id: number; completed: boolean }
  | { type: "delete"; id: number }
  | { type: "clear-completed" };

/** Predicts the list after an action, before the server has answered. */
export function applyTodoAction(
  todos: Todo[],
  action: OptimisticAction,
): Todo[] {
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

export function matchesFilter(todo: Todo, filter: TodoFilter) {
  if (filter === "active") return !todo.completed;
  if (filter === "completed") return todo.completed;
  return true;
}
