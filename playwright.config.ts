import { defineConfig, devices } from "@playwright/test";
import { E2E_DATABASE_URL } from "./tests/test-db";

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Tests the production build on its own port and database, so it can run
  // next to `npm run dev`.
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    // A static file: the database is only ready after global setup.
    url: `${baseURL}/favicon.ico`,
    env: { DATABASE_URL: E2E_DATABASE_URL },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
