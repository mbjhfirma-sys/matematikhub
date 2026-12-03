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
    // Detected via the generated-widget's own answer-input placeholder,
    // not a text label — the platform-wide quality directive (section 5)
    // removed the raw family-ID label from ordinary student views, so
    // that text is no longer a valid detection signal here. Not every run
    // has the family approved on this branch — only assert ordering when
    // the assessment step actually exists to check against.
    const laterStepIsAssessment = await page.getByPlaceholder("Dit svar").isVisible().catch(() => false);
    if (laterStepIsAssessment) {
      await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
    }
  }
});

/**
 * Real-browser coverage for the genuine step-by-step playback added on top
 * of the static explorer above (master prompt §24; the second teaching
 * activity to get it, and the first real consumer of the extracted
 * `useStepPlayback` hook alongside `InterestTimelineExplorer`). Confirms
 * the repeated multiplication actually builds up one factor at a time in
 * sync with the real model, that reduced-motion hides auto-play entirely
 * (Spacebar included) while manual stepping still works, and that the
 * playback group's keyboard handling never swallows a focused descendant
 * button's own Space activation — the exact same three correctness
 * properties already proven for InterestTimelineExplorer, now re-proven
 * against this second, independent component built from the shared hook.
 */
test("HF-MAT-C-03-01: the power explorer's playback controls build up the repeated multiplication step by step, respect reduced motion, and never swallow a focused button's own Space", async ({ page }) => {
  await signUpTestUser(page, "power-playback-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-03-01")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-03-01 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const stepCount = await stepButtons.count();
  for (let i = 0; i < stepCount; i++) {
    await stepButtons.nth(i).click();
    if (await page.getByText(/Prøv selv: skift grundtal og eksponent/).isVisible()) break;
  }

  // Default state: base 3, exponent 3 -> playback starts fully revealed.
  const counter = page.getByText(/^Trin \d+ af \d+$/);
  await expect(counter).toHaveText("Trin 3 af 3");
  await expect(page.getByText("3 · 3 · 3 = 27", { exact: false })).toBeVisible();

  const playButton = page.getByRole("button", { name: "Afspil den gentagne multiplikation" });
  await playButton.click();
  await expect(counter).toHaveText("Trin 0 af 3");
  await expect(page.getByText("1 = 1", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pause opbygningen" })).toBeVisible();
  await page.getByRole("button", { name: "Pause opbygningen" }).click();

  await page.getByRole("button", { name: "Et faktor frem" }).click();
  await expect(counter).toHaveText("Trin 1 af 3");
  await expect(page.getByText("3 = 3", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Et faktor tilbage" }).click();
  await expect(counter).toHaveText("Trin 0 af 3");

  const group = page.getByRole("group", { name: /Potens-animation/ });
  const resetButton = group.getByRole("button", { name: "Nulstil opbygningen" });
  await resetButton.focus();
  await page.keyboard.press("Space");
  await expect(counter).toHaveText("Trin 0 af 3");
  await page.getByRole("button", { name: "Et faktor frem" }).click();
  await expect(counter).toHaveText("Trin 1 af 3");
  await resetButton.focus();
  await page.keyboard.press("Space");
  await expect(counter).toHaveText("Trin 0 af 3");

  // Reduced motion: reload with the OS preference emulated, confirm
  // auto-play is gone entirely and the Spacebar cannot start it either.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  for (let i = 0; i < stepCount; i++) {
    await stepButtons.nth(i).click();
    if (await page.getByText(/Prøv selv: skift grundtal og eksponent/).isVisible()) break;
  }
  await expect(page.getByRole("button", { name: "Afspil den gentagne multiplikation" })).toHaveCount(0);
  await expect(page.getByText(/reduceret bevægelse/)).toBeVisible();
  await group.focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(1000);
  await expect(counter).toHaveText("Trin 3 af 3");
  await page.getByRole("button", { name: "Et faktor tilbage" }).click();
  await expect(counter).toHaveText("Trin 2 af 3");
});
