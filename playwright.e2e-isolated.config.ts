import { defineConfig, devices } from "@playwright/test";

// Used only via `npm run test:e2e:isolated` (tools/run-e2e-isolated.ts),
// never directly — that script is what verifies DATABASE_URL has been
// overridden to the isolated e2e-test branch before this config's webServer
// ever starts. Port 3100 and reuseExistingServer:false (unlike
// playwright.config.ts's 3000/reuse-by-default) are both deliberate: this
// must always be a fresh `next dev` bound to the test branch, never the
// developer's already-running, production-pointed dev server.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev -- -p 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 60_000,
    env: { NEXT_DIST_DIR: ".next-e2e-isolated" },
  },
});
