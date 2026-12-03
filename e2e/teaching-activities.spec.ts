import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for the teaching activities built on the reusable
 * registry (`fraction-equivalence.extend.v1`, `equation-balance.preserve-
 * equality.v1`, Batch C's `percentage-bar.part-whole.v1` and
 * `growth-factor.explore.v1`, and the chapter-05 coverage-reconciliation
 * activity `cas-workflow.solve-and-verify.v1`) — confirms each is
 * genuinely interactive (changing a control changes the displayed
 * mathematics, not a static illustration) via the same `teaching_explore`
 * step mechanism `power-explorer.spec.ts` already proved for Powers.
 */

async function findStepByText(page: import("@playwright/test").Page, text: string | RegExp) {
  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const count = await stepButtons.count();
  for (let i = 0; i < count; i++) {
    await stepButtons.nth(i).click();
    if (await page.getByText(text).isVisible().catch(() => false)) return true;
  }
  return false;
}

test("HF-MAT-C-02-02: the fraction-equivalence explorer updates both bars when the multiplier changes", async ({ page }) => {
  await signUpTestUser(page, "fraction-equiv-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-02-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-02-02 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: forlæng en brøk/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-02-02 not found");

  // Initial state: base 1/2, multiplier 3 -> extended 3/6. Scoped to the
  // bars container specifically, since "1/2" also appears in the stepper
  // control above (real DOM text read off FractionBarDiagram's own
  // figcaption, not asserted against the activity's internal formula).
  const barsContainer = page.locator("div.justify-center.gap-6");
  await expect(barsContainer.getByText("1/2", { exact: true })).toBeVisible();
  await expect(barsContainer.getByText("3/6", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /forøg forlæng med/i }).click();
  await expect(barsContainer.getByText("4/8", { exact: true })).toBeVisible();
  await expect(barsContainer.getByText("3/6", { exact: true })).not.toBeVisible();
});

test("HF-MAT-C-05-03: the equation-balance explorer steps through subtract-then-divide, and the broken-balance demo fails verification", async ({ page }) => {
  await signUpTestUser(page, "eq-balance-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-05-03")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-05-03 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: udfør den samme operation/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-05-03 not found");

  // Scoped to the equation-display element specifically — the explanation
  // text below also contains the same equation as a substring in prose.
  const equationDisplay = page.locator("p.font-mono.text-2xl");
  await expect(equationDisplay).toHaveText("3x + 2 = 14");
  await page.getByRole("button", { name: "Træk 2 fra begge sider" }).click();
  await expect(equationDisplay).toHaveText("3x = 12");

  await page.getByRole("button", { name: /hvad sker der, hvis vi glemmer den anden side/i }).click();
  // The broken-balance demo uses its own separate equation (2x+6=14,
  // matching the manuscript's own second worked example) — wrongX=7
  // checks out to 20, not 14, in the amber warning box specifically.
  const brokenDemoBox = page.locator("div.bg-amber-50");
  await expect(brokenDemoBox).toContainText("x = 7");
  await expect(brokenDemoBox).toContainText("20, ikke 14");

  await page.getByRole("button", { name: "Divider begge sider med 3" }).click();
  await expect(equationDisplay).toHaveText("x = 4");
});

test("HF-MAT-C-07-02: the percentage-bar explorer updates the shaded-field count and amount when the percent changes", async ({ page }) => {
  await signUpTestUser(page, "pct-bar-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-07-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-07-02 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: skift procentdelen/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-07-02 not found");

  await expect(page.getByText("25 felter markeret af 100")).toBeVisible();
  await expect(page.getByText("25 % af 100 kr.")).toBeVisible();

  await page.getByRole("button", { name: "Forøg procent" }).click();
  await expect(page.getByText("30 felter markeret af 100")).toBeVisible();
  await expect(page.getByText("25 felter markeret af 100")).not.toBeVisible();
});

test("HF-MAT-C-07-06: the growth-factor explorer switches between vækst and fald as r crosses zero", async ({ page }) => {
  await signUpTestUser(page, "growth-factor-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-07-06")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-07-06 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: skift den procentvise ændring/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-07-06 not found");

  await expect(page.getByText("Nu: 120 kr. (vokset)")).toBeVisible();

  for (let i = 0; i < 8; i++) {
    await page.getByRole("button", { name: "Formindsk ændring r" }).click();
  }
  await expect(page.getByText("Nu: 80 kr. (faldet)")).toBeVisible();
});

test("HF-MAT-C-05-12: the CAS-workflow explorer shows both solutions of x²=16 and filters the negative root in the square-side context", async ({ page }) => {
  await signUpTestUser(page, "cas-workflow-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-05-12")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-05-12 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: vælg en ligning/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-05-12 not found");

  await expect(page.getByText("Resultat: x = 5")).toBeVisible();

  await page.getByRole("button", { name: "x² = 16", exact: true }).click();
  await expect(page.getByText("Resultat: x = -4 eller 4")).toBeVisible();
  await expect(page.getByText("x = -4: går op i den oprindelige ligning")).toBeVisible();
  await expect(page.getByText(/giver ikke fysisk mening her/)).not.toBeVisible();

  await page.getByRole("button", { name: /hvor x er sidelængden/ }).click();
  await expect(page.getByText("x = -4: går op i den oprindelige ligning — men giver ikke fysisk mening her")).toBeVisible();
});

// Real-browser coverage for InterestTimelineExplorer's playback animation
// (added for the "VISUALIZATION STUDIO AND STUDENT LEARNING EXPANSION"
// directive's own explicit checklist: playback, pause, stepping, reset,
// speed adjustment, reduced motion, mathematical synchronization, keyboard
// interaction, responsive layout). `initialState` is `{ startPresetIndex:
// 1, percent: 8, years: 6 }`, so the model always starts fully revealed
// ("År 6 af 6") until a playback control is used — the original,
// pre-animation behavior, confirmed unchanged here too.
test("HF-MAT-C-08-02: the interest-timeline explorer's playback controls build up the bars year by year, in sync with the real model, and pause/step/reset/speed all work", async ({
  page,
}) => {
  await signUpTestUser(page, "interest-timeline-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-08-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-08-02 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: skift renten/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-08-02 not found");

  // A generic "År X af Y" pattern — not anchored to "af 6" — since this
  // test later changes the total number of years via the stepper.
  const counter = page.getByText(/^År \d+ af \d+$/);
  await expect(counter).toHaveText("År 6 af 6");

  // Mathematical synchronization: with 6 years fully revealed, exactly 7
  // year-bars (0..6) are rendered, and year 0's bars both equal the exact
  // starting capital (1000 kr. — compound and simple are identical at
  // year 0 by construction, before any interest has accrued).
  const yearBars = page.locator("div.justify-center.gap-3 > div.flex.flex-col.items-center.gap-1");
  await expect(yearBars).toHaveCount(7);
  await expect(yearBars.first().locator("div.bg-neutral-300")).toHaveAttribute("title", "Simpel: 1000 kr.");
  await expect(yearBars.first().locator("div.bg-brand-400\\/80")).toHaveAttribute("title", "Sammensat: 1000 kr.");

  // Playback: clicking Afspil restarts from year 0 and advances.
  await page.getByRole("button", { name: "Afspil opbygningen år for år" }).click();
  await expect(counter).toHaveText("År 0 af 6");
  await expect(yearBars).toHaveCount(1);
  await expect(counter).toHaveText("År 1 af 6", { timeout: 5000 });
  await expect(yearBars).toHaveCount(2);

  // Pause: stops advancing — captured text must stay put for a bit.
  await page.getByRole("button", { name: "Pause opbygningen" }).click();
  const pausedAt = await counter.textContent();
  await page.waitForTimeout(1500);
  await expect(counter).toHaveText(pausedAt!);

  // Stepping forward/backward.
  await page.getByRole("button", { name: "Et år frem" }).click();
  await expect(counter).toHaveText("År 2 af 6");
  await page.getByRole("button", { name: "Et år tilbage" }).click();
  await expect(counter).toHaveText("År 1 af 6");

  // Reset returns to year 0.
  await page.getByRole("button", { name: "Nulstil opbygningen" }).click();
  await expect(counter).toHaveText("År 0 af 6");

  // Speed adjustment: clicking a speed button changes which one is
  // pressed (aria-pressed is the accessible source of truth, not color).
  const normalSpeed = page.getByRole("button", { name: "Normal", exact: true });
  const fastSpeed = page.getByRole("button", { name: "Hurtig", exact: true });
  await expect(normalSpeed).toHaveAttribute("aria-pressed", "true");
  await expect(fastSpeed).toHaveAttribute("aria-pressed", "false");
  await fastSpeed.click();
  await expect(fastSpeed).toHaveAttribute("aria-pressed", "true");
  await expect(normalSpeed).toHaveAttribute("aria-pressed", "false");

  // Changing an existing stepper still snaps immediately back to the
  // full, non-animated result — zero regression for the original UX.
  await page.getByRole("button", { name: "Forøg antal år" }).click();
  await expect(counter).toHaveText("År 7 af 7");
});

test("HF-MAT-C-08-02: keyboard shortcuts work on the playback group but never swallow a focused button's own Space/Enter activation", async ({
  page,
}) => {
  await signUpTestUser(page, "interest-timeline-kbd-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-08-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-08-02 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: skift renten/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-08-02 not found");

  const counter = page.getByText(/^År \d+ af 6$/);
  const group = page.getByRole("group", { name: /Rentes rente-animation/ });

  // Arrow keys scrub year-by-year ONLY when the group wrapper itself has
  // focus (not a descendant button).
  await group.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(counter).toHaveText("År 5 af 6");
  await page.keyboard.press("ArrowRight");
  await expect(counter).toHaveText("År 6 af 6");

  // Space on the group toggles play.
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Pause opbygningen" })).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Afspil opbygningen år for år" })).toBeVisible();

  // Confirmed real bug, fixed: pressing Space while a DESCENDANT button
  // has focus must activate THAT button natively, not be intercepted by
  // the group's own keydown handler. Reset is a clean way to observe
  // this — the play/pause above left the reveal at year 0 (Play resets
  // to 0 before advancing; Pause can land before the first step fires),
  // so step FORWARD first (never disabled here) to move away from 0,
  // then focus Reset directly and activate it with Space (not a click).
  await page.getByRole("button", { name: "Et år frem" }).click();
  await expect(counter).toHaveText("År 1 af 6");
  const resetButton = page.getByRole("button", { name: "Nulstil opbygningen" });
  await resetButton.focus();
  await page.keyboard.press("Space");
  await expect(counter).toHaveText("År 0 af 6");
});

test("HF-MAT-C-08-02: reduced-motion preference hides auto-play entirely and the Spacebar cannot start playback either", async ({
  page,
}) => {
  // Set BEFORE navigating, matching how a real OS-level preference would
  // already be active when the page first renders.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signUpTestUser(page, "interest-timeline-reduced-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-08-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-08-02 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: skift renten/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-08-02 not found");

  // The Play button and speed selector are not merely hidden by CSS —
  // they are not rendered at all — and the explanatory note is shown.
  await expect(page.getByRole("button", { name: "Afspil opbygningen år for år" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Normal", exact: true })).toHaveCount(0);
  await expect(page.getByText(/reduceret bevægelse/)).toBeVisible();

  // Confirmed real bug, fixed: the Spacebar shortcut must not be able to
  // start auto-play just because the button happens to be hidden.
  const counter = page.getByText(/^År \d+ af 6$/);
  await expect(counter).toHaveText("År 6 af 6");
  await page.getByRole("group", { name: /Rentes rente-animation/ }).focus();
  await page.keyboard.press("Space");
  await page.waitForTimeout(1000);
  await expect(counter).toHaveText("År 6 af 6");

  // Manual stepping remains fully available regardless of the preference.
  await page.getByRole("button", { name: "Et år tilbage" }).click();
  await expect(counter).toHaveText("År 5 af 6");
});

test("HF-MAT-C-08-02: the interest-timeline explorer stays usable at phone width with no horizontal overflow", async ({ page }) => {
  await signUpTestUser(page, "interest-timeline-mobile-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-08-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-08-02 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const found = await findStepByText(page, /Prøv selv: skift renten/);
  if (!found) throw new Error("teaching_explore step for HF-MAT-C-08-02 not found");

  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.getByRole("button", { name: "Afspil opbygningen år for år" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);

  await page.getByRole("button", { name: "Afspil opbygningen år for år" }).click();
  await expect(page.getByText(/^År \d+ af 6$/)).toBeVisible();
});
