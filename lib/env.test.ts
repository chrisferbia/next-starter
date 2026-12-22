import { expect, test } from "vitest";
import { getEnv } from "./env";

const VALID = "postgresql://postgres:secret@127.0.0.1:5433/postgres";

function errorFor(source: Record<string, string | undefined>) {
  try {
    getEnv(source);
  } catch (error) {
    return (error as Error).message;
  }
  throw new Error("Expected getEnv to throw");
}

test("accepts valid settings and treats an empty DIRECT_URL as not set", () => {
  expect(getEnv({ DATABASE_URL: VALID, DIRECT_URL: "" })).toEqual({
    DATABASE_URL: VALID,
    DIRECT_URL: undefined,
  });
});

test.each([undefined, ""])("reports a missing DATABASE_URL (%j)", (value) => {
  expect(errorFor({ DATABASE_URL: value })).toContain(
    "  - DATABASE_URL is missing\n",
  );
});

test.each([
  ["a different database", "file:local.db", "must start with postgresql://"],
  [
    "the Supabase placeholder",
    "postgresql://postgres:[YOUR-PASSWORD]@db.example.com:5432/postgres",
    "still contains [YOUR-PASSWORD]",
  ],
  [
    "an unencoded password",
    "postgresql://postgres:se/cret@db.example.com:5432/postgres",
    "is not a valid URL",
  ],
])("explains %s", (_name, value, message) => {
  expect(errorFor({ DATABASE_URL: value })).toContain(
    `DATABASE_URL ${message}`,
  );
});

test("reports every problem at once", () => {
  const message = errorFor({ DIRECT_URL: "nope" });
  expect(message).toContain("DATABASE_URL is missing");
  expect(message).toContain("DIRECT_URL must start with postgresql://");
});

test("never prints the value, because it contains a password", () => {
  expect(
    errorFor({ DATABASE_URL: "mysql://root:hunter2@host/db" }),
  ).not.toContain("hunter2");
});
