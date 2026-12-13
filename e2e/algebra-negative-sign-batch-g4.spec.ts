import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "algebra-expand.negative-sign.v1";
const GENERATOR_VERSION = "algebra-expand-v1";

/**
 * Real-browser verification of HF-MAT-C-04-05 ("Minus foran parenteser")
 * as part of Priority G's fourth scaling batch (migrate-batch-g4.ts).
 * Same math-field widget as HF-MAT-C-04-04 — this spec only confirms it
 * renders, not its grading (already covered by
 * generated-algebra-expression.spec.ts).
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-04-05 via the real Mine kurser chapter journey: worked example (every term inside the parenthesis flips sign, even an already-negative one), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "algebra-negative-sign-g4-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-04-05")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-04-05 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Minus foran parenteser");

  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/5x−\(2x−3\) = 5x−2x\+3 = 3x\+3/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/hvad sker der med fortegnene inde i parentesen\?/)).toBeVisible();
  // getByRole, not getByText — the lesson's own objectiveDa paragraph
  // (added by a later directive) happens to share this substring, which
  // a page-wide getByText would also match.
  await page.getByRole("button", { name: "ALLE led i parentesen skifter fortegn", exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/ikke kun det første led/)).toBeVisible();

  await expect(container.getByRole("button", { name: /^Udforsk/ })).toBeVisible();
  await expect(container.getByRole("button", { name: "Guidet øvelse" })).toBeVisible();

  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@algebra-negative-sign-batch-g4.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Minus foran parenteser");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.locator("math-field")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
