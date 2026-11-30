/**
 * Runs the Playwright e2e suite against the isolated `e2e-test` Neon branch
 * instead of production — the "isolated Neon testing infrastructure"
 * required so that tests needing database writes (approvals, synthetic
 * student accounts, etc.) never touch real student records.
 *
 * Refuses to run at all if TEST_DATABASE_URL is missing or resolves to the
 * same host as DATABASE_URL — the preflight safeguard. This script, not
 * convention alone, is what makes "never write to production" enforceable:
 * every DB-writing e2e test still imports `src/lib/db`, which only ever
 * reads `process.env.DATABASE_URL` — so isolation works by overriding that
 * variable for the child process, never by adding a second db client.
 *
 * Usage: npm run test:e2e:isolated -- [any playwright test args/paths]
 */
import { spawn } from "node:child_process";

// The pooled and unpooled hosts for the same branch differ only by a
// "-pooler" infix (confirmed against this project's own production and
// e2e-test branches) — stripped before comparing so a pooled
// DATABASE_URL and an unpooled TEST_DATABASE_URL (or vice versa) for the
// same branch are still correctly detected as "the same database."
function branchEndpointId(url: string): string {
  const firstLabel = new URL(url).hostname.split(".")[0];
  return firstLabel.replace(/-pooler$/, "");
}

const prodUrl = process.env.DATABASE_URL;
const testUrl = process.env.TEST_DATABASE_URL;

if (!prodUrl) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}
if (!testUrl) {
  console.error(
    "TEST_DATABASE_URL is not set. Create an isolated branch and add its connection string to .env " +
      "(see .env.example) before running e2e tests that write to the database.",
  );
  process.exit(1);
}

if (branchEndpointId(testUrl) === branchEndpointId(prodUrl)) {
  console.error(
    "Refusing to run: TEST_DATABASE_URL resolves to the same Neon branch as DATABASE_URL (production). " +
      "This script exists specifically to prevent e2e tests from writing to production.",
  );
  process.exit(1);
}

console.log(`Isolated e2e run: DB branch endpoint "${branchEndpointId(testUrl)}" (production is "${branchEndpointId(prodUrl)}").`);

const args = process.argv.slice(2);
const child = spawn(
  "node_modules/.bin/playwright",
  ["test", "--config=playwright.e2e-isolated.config.ts", ...args],
  {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: testUrl },
  },
);

child.on("exit", (code) => process.exit(code ?? 1));
