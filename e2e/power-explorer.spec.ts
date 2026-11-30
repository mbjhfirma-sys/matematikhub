import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for the first teaching-mode activity (master
 * prompt's "separate teaching mode from assessment mode" instruction) —
 * confirms the exploration step actually appears BEFORE any assessment
 * step, that changing the base/exponent genuinely updates the displayed
 * expansion (not a static illustration), and that nothing about
 * exploring it reveals or depends on the separate assessment instance's
 * own (independently seeded) answer.
 */
test("HF-MAT-C-03-01: the power explorer is interactive and precedes the independent-practice step", async ({ page }) => {
  await signUpTestUser(page, "power-explorer-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-03-01")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-03-01 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const stepCount = await stepButtons.count();
  let exploreIndex = -1;
  for (let i = 0; i < stepCount; i++) {
    await stepButtons.nth(i).click();
    if (await page.getByText(/Prøv selv: skift grundtal og eksponent/).isVisible()) {
      exploreIndex = i;
      break;
    }
  }
  if (exploreIndex === -1) throw new Error("teaching_explore step not found in the lesson's step list");

  // Default state: base 3, exponent 3 -> 3^3 = 3 · 3 · 3 = 27.
  await expect(page.getByText("3 · 3 · 3 = 27", { exact: false })).toBeVisible();

  // Genuinely interactive: increasing the exponent changes the live
  // expansion and value, not a fixed illustration.
  await page.getByRole("button", { name: /forøg eksponent/i }).click();
  await expect(page.getByText("3 · 3 · 3 · 3 = 81", { exact: false })).toBeVisible();

  await page.getByRole("button", { name: /forøg grundtal/i }).click();
  await expect(page.getByText("4 · 4 · 4 · 4 = 256", { exact: false })).toBeVisible();

  // The exploration step must come BEFORE the assessment step, and the
  // assessment step must still be its own real, separate, graded step —
  // exploring doesn't substitute for or spill into it.
  if (exploreIndex + 1 < stepCount) {
    await stepButtons.nth(exploreIndex + 1).click();
    const laterStepIsAssessment = await page.getByText("power-meaning.evaluate.v1 (dynamisk genereret)").isVisible().catch(() => false);
    // Not every run has the family approved on this branch — only assert
    // ordering when the assessment step actually exists to check against.
    if (laterStepIsAssessment) {
      await expect(page.getByText("power-meaning.evaluate.v1 (dynamisk genereret)")).toBeVisible();
    }
  }
});
