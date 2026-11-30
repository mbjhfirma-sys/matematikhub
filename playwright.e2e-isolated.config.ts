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
  // Measured, not guessed: two independent, unrelated specs
  // (statistics-task.spec.ts, practice-dynamic-gated.spec.ts) have each hit
  // Playwright's 30s default mid-navigation, both only ~5-6 minutes into a
  // long continuous full-suite run, both with a server-side "destination
  // stream closed early" error, both passing in well under 15s when re-run
  // alone immediately after. `next dev` (this config's own webServer)
  // compiles each route on demand; under sustained load that occasionally
  // exceeds 30s even though the route itself is fast once warm. This
  // doubles the ceiling rather than removing it, so a genuinely hanging
  // request still fails loudly instead of being hidden.
  timeout: 60_000,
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
