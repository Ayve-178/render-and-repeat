import { defineConfig, devices } from "@playwright/test";

/**
 * E2E config. The dev server is used on purpose: React's <Profiler> onRender
 * (the source of every render metric) is active in development, so the memo
 * proof is observable without a --profile production build. Specs live in e2e/.
 *
 * PW_PORT overrides the port (default 3000) — handy locally when a dev server
 * is already running on another port; reuseExistingServer then reuses it.
 */
const PORT = process.env.PW_PORT ?? "3000";
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: BASE_URL,
    navigationTimeout: 60_000,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run dev -- -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
