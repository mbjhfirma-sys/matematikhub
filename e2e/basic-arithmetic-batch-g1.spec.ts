import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "basic-arithmetic.four-operations.v1";
const GENERATOR_VERSION = "basic-arithmetic-v1";

/**
 * Real-browser verification of HF-MAT-C-01-03 ("De fire regningsarter") as
 * part of Priority G's first scaling batch (migrate-batch-g1.ts) — the same
 * shape as every lesson in that batch: an approved family with no
 * misconception hook and no teaching activity, so "Udforsk" and "Guidet
 * øvelse" are left untouched and only the 6 redundant "Selvstændig opgave"
 * blocks are replaced by the new worked example and reasoning check.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-01-03 via the real Mine kurser chapter journey: worked example (division by zero), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "basic-arithmetic-g1-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-01-03")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-01-03 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "De fire regningsarter");

  // --- No duplicated generic blocks.
  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  // --- Worked example: real, passive demonstration (division by zero).
  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/Man kan ALDRIG dividere med 0/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  // --- Reasoning check: the same point, as a question.
  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Hvad er 7 ÷ 0\?/)).toBeVisible();
  await page.getByText("Det er ikke defineret", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/Division med 0 er aldrig defineret/)).toBeVisible();

  // --- Pre-existing generic "Udforsk"/"Guidet øvelse" left untouched (no
  // teaching activity or family-replacement is in scope for this lesson).
  await expect(container.getByRole("button", { name: /^Udforsk/ })).toBeVisible();
  await expect(container.getByRole("button", { name: "Guidet øvelse" })).toBeVisible();

  // --- Dynamic independent practice now takes the place of the deleted
  // "Selvstændig opgave" blocks. Temporary, self-cleaning, null-contentHash
  // approval — same established pattern as every representative-lesson
  // spec, needed because content-hash.ts hashes gradeAnswerField by
  // .toString() unconditionally, so a tsx-run approveFamily() call would
  // never match the real dev server's hash.
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@basic-arithmetic-batch-g1.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "De fire regningsarter");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
