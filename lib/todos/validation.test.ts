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
      todoSearchParamsSchema.parse({ filter: "active", q: " milk " }),
    ).toEqual({
      filter: "active",
      q: "milk",
    });
  });

  test("falls back to defaults for missing or bad values", () => {
    const defaults = { filter: "all", q: "" };
    expect(todoSearchParamsSchema.parse({})).toEqual(defaults);
    expect(
      todoSearchParamsSchema.parse({ filter: "xyz", q: ["a", "b"] }),
    ).toEqual(defaults);
  });
});
