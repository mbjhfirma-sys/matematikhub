import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { users } from "../src/lib/db/schema/auth";

/**
 * Real-browser check for the internal Exercise Studio (master prompt item
 * 5, v1): confirms the reviewer-allowlist gate actually redirects a normal
 * signed-in student away, confirms an allowlisted account can reach it, and
 * confirms the page shows REAL data (chapter 01's known 7/7 context
 * coverage, and HF-MAT-C-01-01's actual manuscript text) rather than a
 * mock/placeholder screen. Requires EXERCISE_STUDIO_REVIEWER_EMAILS to
 * include the fixed email this spec signs up with — set by whoever invokes
 * this spec, e.g.:
 *   EXERCISE_STUDIO_REVIEWER_EMAILS="exercise-studio-reviewer@example.com" \
 *     npm run test:e2e:isolated -- e2e/exercise-studio.spec.ts
 */
async function signUpWithFixedEmail(page: Page, email: string, namePrefix: string) {
  await page.goto("/signup");
  await page.fill("#name", namePrefix);
  await page.fill("#email", email);
  await page.fill("#password", "testpassword123");
  await page.selectOption("#track", { index: 1 });
  await page.getByRole("button", { name: /opret|tilmeld|sign up/i }).click();
  await page.waitForURL(/dashboard|courses|lessons/, { timeout: 30000 });
}

test("a non-allowlisted signed-in student is redirected away from the Exercise Studio", async ({ page }) => {
  await signUpWithFixedEmail(page, `not-a-reviewer-${Date.now()}@example.com`, "not-reviewer");
  await page.goto("/admin/exercise-studio");
  await page.waitForURL(/dashboard/, { timeout: 15000 });
});

test("an allowlisted account sees the real curriculum data, not a mock screen", async ({ page }) => {
  const reviewerEmail = process.env.EXERCISE_STUDIO_REVIEWER_EMAILS?.split(",")[0]?.trim();
  if (!reviewerEmail) {
    throw new Error("EXERCISE_STUDIO_REVIEWER_EMAILS must be set (to a single test email) for this test to run.");
  }
  // Fixed email (so the allowlist can match it) means a prior run's account
  // may already exist on this isolated branch — delete it first so signup
  // never fails on "already registered".
  await db.delete(users).where(eq(users.email, reviewerEmail));
  await signUpWithFixedEmail(page, reviewerEmail, "studio-reviewer");

  await page.goto("/admin/exercise-studio");
  await expect(page.getByRole("heading", { name: "Curriculum-oversigt" })).toBeVisible();
  await expect(page.getByText("287 lektioner")).toBeVisible();

  // Chapter 01 is known (from this session's own work) to be 7/7 on both
  // context and static publication — a real, specific assertion, not a
  // generic "something rendered" smoke check.
  const chapterSummary = page.locator("summary", { hasText: "Tal og grundlæggende regning" });
  await expect(chapterSummary).toContainText("7/7 lesson-context");
  await expect(chapterSummary).toContainText("7/7 statisk udgivet");

  await page.getByRole("link", { name: /HF-MAT-C-01-01/ }).click();
  await expect(page.getByRole("heading", { name: "Talmængder" })).toBeVisible();
  // The real manuscript opens with this exact line (tools/data/hf-matematik-c-287.json) —
  // confirms the page is reading the actual source file, not placeholder text.
  await expect(page.getByText(/Her på tavlen har jeg skrevet fem tal/)).toBeVisible();
  await expect(page.getByText("number-sets.classify.v1").first()).toBeVisible();

  await db.delete(users).where(eq(users.email, reviewerEmail));
});
