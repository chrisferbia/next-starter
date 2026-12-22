import { describe, expect, test } from "vitest";
import {
  todoFormSchema,
  todoIdSchema,
  todoSearchParamsSchema,
} from "./validation";

describe("todoFormSchema", () => {
  test("trims text and stores an empty description as null", () => {
    expect(
      todoFormSchema.parse({ title: "  Buy milk ", description: "  " }),
    ).toEqual({ title: "Buy milk", description: null });
  });

  test("rejects a title that is only spaces", () => {
    expect(todoFormSchema.safeParse({ title: "   " }).success).toBe(false);
  });

  test("allows 200 characters in a title, but not 201", () => {
    expect(todoFormSchema.safeParse({ title: "a".repeat(200) }).success).toBe(
      true,
    );
    expect(todoFormSchema.safeParse({ title: "a".repeat(201) }).success).toBe(
      false,
    );
  });
});

test("allows 1000 characters in a description, but not 1001", () => {
  const valid = (length: number) =>
    todoFormSchema.safeParse({ title: "a", description: "a".repeat(length) })
      .success;

  expect(valid(1000)).toBe(true);
  expect(valid(1001)).toBe(false);
});

describe("todoIdSchema", () => {
  test("accepts an id from the URL", () => {
    expect(todoIdSchema.parse("42")).toBe(42);
  });

  test.each(["abc", "0", "-1", "1.5", "2147483648"])("rejects %s", (id) => {
    expect(todoIdSchema.safeParse(id).success).toBe(false);
  });
});

describe("todoSearchParamsSchema", () => {
  test("keeps valid values", () => {
    expect(
      todoSearchParamsSchema.parse({
        filter: "active",
        q: " milk ",
        page: "2",
      }),
    ).toEqual({
      filter: "active",
      q: "milk",
      page: 2,
    });
  });

  test("falls back to defaults for missing or bad values", () => {
    const defaults = { filter: "all", q: "", page: 1 };
    expect(todoSearchParamsSchema.parse({})).toEqual(defaults);
    expect(
      todoSearchParamsSchema.parse({ filter: "xyz", q: ["a", "b"] }),
    ).toEqual(defaults);
  });

  test.each(["0", "-1", "1.5", "abc", ""])("treats page %j as 1", (page) => {
    expect(todoSearchParamsSchema.parse({ page }).page).toBe(1);
  });
});
