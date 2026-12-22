import { expect, test } from "vitest";
import { applyTodoAction, matchesFilter } from "./optimistic";
import type { Todo } from "./types";

const todo = (id: number, completed: boolean): Todo => ({
  id,
  title: `Todo ${id}`,
  description: null,
  completed,
  createdAt: new Date(0),
  updatedAt: new Date(0),
});

const list = [todo(1, false), todo(2, true), todo(3, false)];

test("toggle changes only the matching todo", () => {
  const result = applyTodoAction(list, {
    type: "toggle",
    id: 1,
    completed: true,
  });
  expect(result.map((t) => t.completed)).toEqual([true, true, false]);
});

test("delete removes only the matching todo", () => {
  const result = applyTodoAction(list, { type: "delete", id: 2 });
  expect(result.map((t) => t.id)).toEqual([1, 3]);
});

test("clear-completed keeps active todos", () => {
  const result = applyTodoAction(list, { type: "clear-completed" });
  expect(result.map((t) => t.id)).toEqual([1, 3]);
});

test("matchesFilter follows the selected filter", () => {
  const ids = (filter: "all" | "active" | "completed") =>
    list.filter((t) => matchesFilter(t, filter)).map((t) => t.id);

  expect(ids("all")).toEqual([1, 2, 3]);
  expect(ids("active")).toEqual([1, 3]);
  expect(ids("completed")).toEqual([2]);
});
