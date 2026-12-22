// Must stay first: it points `db` at the test database.
import "./vitest-env";
import { afterAll, beforeEach, vi } from "vitest";
import { db, todos } from "@/lib/db";

// These only work inside a running Next.js server.
vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  updateTag: vi.fn(),
}));

// Like the real one, `redirect` throws so that nothing after it runs.
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));

beforeEach(async () => {
  vi.clearAllMocks();
  await db.delete(todos);
});

afterAll(async () => {
  await db.$client.end();
});
