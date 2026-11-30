import { defineConfig, devices } from "@playwright/test";

// E2E/integration layer, separate from tests/*.test.ts (pure-logic unit
// tests, run via `npm test`, no server needed). These need the real app —
// `reuseExistingServer` means running this locally against an already-live
// `next dev` (this project's normal state) attaches to it rather than
// starting a second, conflicting instance; CI starts its own.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  // A single `next dev` process, not a horizontally-scaled server — running
  // multiple browser engines' worth of tests concurrently against it causes
  // real timeouts under load (confirmed: the same suite is reliable at
  // workers:1, flaky at the default concurrency). Revisit if this suite
  // grows enough that serial execution becomes the slower bottleneck.
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"] } },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
