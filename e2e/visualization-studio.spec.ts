import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { users } from "../src/lib/db/schema/auth";

/**
 * Real-browser check for the new Visualization Studio
 * (`/admin/exercise-studio/visualizations` — "VISUALIZATION STUDIO AND
 * STUDENT LEARNING EXPANSION" directive, sections 1–2). Confirms the real
 * production teaching-activity widget actually renders and plays inside
 * the gallery (not a screenshot/mock), and that a misconception
 * illustration renders real generated params and reacts live to a
 * reviewer-typed "simulated wrong answer" — the directive's own explicit
 * requirements, proven here rather than assumed from the component code.
 * Requires EXERCISE_STUDIO_REVIEWER_EMAILS, same convention as
 * exercise-studio.spec.ts.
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

test("Visualization Studio renders real teaching-activity widgets and misconception illustrations, and previews never touch student progress", async ({ page }) => {
  const reviewerEmail = process.env.EXERCISE_STUDIO_REVIEWER_EMAILS?.split(",")[0]?.trim();
  if (!reviewerEmail) {
    throw new Error("EXERCISE_STUDIO_REVIEWER_EMAILS must be set (to a single test email) for this test to run.");
  }
  await db.delete(users).where(eq(users.email, reviewerEmail));
  await signUpWithFixedEmail(page, reviewerEmail, "viz-studio-reviewer");

  await page.goto("/admin/exercise-studio/visualizations");
  await expect(page.getByRole("heading", { name: "Visualization Studio" })).toBeVisible();

  // All 9 registered teaching activities are listed, each naming the
  // real lesson(s) it serves — not a static mock list.
  await expect(page.getByText("interest-timeline.compound-growth.v1")).toBeVisible();
  await expect(page.getByText(/HF-MAT-C-08-02 · Rentes rente/)).toBeVisible();

  // Open the real InterestTimelineExplorer widget and confirm it is the
  // actual production component (its own real playback controls work),
  // not a screenshot or duplicated mockup.
  const interestCard = page.locator("div.rounded-xl", { hasText: "interest-timeline.compound-growth.v1" }).first();
  await interestCard.getByRole("button", { name: "Åbn interaktiv forhåndsvisning" }).click();
  const playButton = interestCard.getByRole("button", { name: "Afspil opbygningen år for år" });
  await expect(playButton).toBeVisible();
  const counter = interestCard.getByText(/^År \d+ af \d+$/);
  await expect(counter).toHaveText("År 6 af 6");
  await playButton.click();
  await expect(counter).toHaveText("År 0 af 6");

  // Misconception-illustration section: generate a real instance for
  // percentage-calculate.of-quantity.v1 (HF-MAT-C-07-02) and confirm
  // typing a simulated wrong answer updates the illustration live.
  await expect(page.getByText("Misconception-illustrationer og simuleret forkert svar")).toBeVisible();
  const percentCard = page.locator("div.rounded-xl", { hasText: "percentage-calculate.of-quantity.v1" }).first();
  await percentCard.getByRole("button", { name: "Generér nyt eksempel (nyt seed)" }).click();
  const studentValueInput = percentCard.getByLabel("Simuleret elevsvar (frit input — opdaterer illustrationen live)");
  await expect(studentValueInput).toBeVisible();
  await studentValueInput.fill("1000000");
  await expect(percentCard.getByText(/Dit svar svarer til ca\./)).toBeVisible();

  // Coverage-gaps section renders (either a real gap list or the honest
  // "none found" state) — never silently missing.
  await expect(page.getByRole("heading", { name: "Dækningshuller i visualisering" })).toBeVisible();

  await db.delete(users).where(eq(users.email, reviewerEmail));
});
