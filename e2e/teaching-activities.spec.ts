import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for the two new teaching activities built on the
 * reusable registry introduced this pass (`fraction-equivalence.extend.v1`,
 * `equation-balance.preserve-equality.v1`) — confirms each is genuinely
 * interactive (changing a control changes the displayed mathematics, not
 * a static illustration) via the same `teaching_explore` step mechanism
 * `power-explorer.spec.ts` already proved for Powers.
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
