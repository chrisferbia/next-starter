import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("."),
      // The real module throws outside of a React Server environment.
      "server-only": path("./node_modules/server-only/empty.js"),
    },
  },
  test: {
    include: ["lib/**/*.test.ts"],
    globalSetup: "./tests/vitest-global-setup.ts",
    setupFiles: "./tests/vitest-setup.ts",
    // Test files share one database, so run them one at a time.
    fileParallelism: false,
  },
});
