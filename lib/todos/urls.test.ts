import { expect, test } from "vitest";
import { todosHref } from "./urls";

test("leaves defaults out of the URL", () => {
  expect(todosHref({ filter: "all", q: "", page: 1 })).toBe("/todos");
});

test("includes and encodes everything else", () => {
  expect(todosHref({ filter: "active", q: "a&b", page: 2 })).toBe(
    "/todos?filter=active&q=a%26b&page=2",
  );
});
