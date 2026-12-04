import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "negative-numbers.sign-rules.v1";
const GENERATOR_VERSION = "negative-numbers-v1";

/**
 * Real-browser verification of HF-MAT-C-01-04 ("Regning med negative tal")
 * as part of Priority G's first scaling batch (migrate-batch-g1.ts). Shares
 * a chapter with HF-MAT-C-01-03 (also in this batch) — the shared helper's
 * container scoping (xpath=.. to the accordion's own direct parent) keeps
 * the two lessons' identically-named "Løst eksempel"/"Forstå hvorfor" steps
 * from colliding, same fix applied across every earlier representative-
 * lesson spec.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-01-04 via the real Mine kurser chapter journey: worked example (subtracting vs. adding a negative), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "negative-numbers-g1-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-01-04")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-01-04 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Regning med negative tal");

  // --- No duplicated generic blocks, scoped to THIS lesson (not the other
  // batch-G1 lesson sharing the same chapter).
  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  // --- Worked example: real, passive demonstration.
  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/5 − \(−3\) = 8 og 5 \+ \(−3\) = 2/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  // --- Reasoning check: the same point, as a question.
  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Er 5 − \(−3\) det samme som 5 \+ \(−3\)\?/)).toBeVisible();
  await page.getByText("5 − (−3) = 5 + 3 = 8", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/8 ≠ 2/)).toBeVisible();

  // --- Pre-existing generic "Udforsk"/"Guidet øvelse" left untouched.
  await expect(container.getByRole("button", { name: /^Udforsk/ })).toBeVisible();
  await expect(container.getByRole("button", { name: "Guidet øvelse" })).toBeVisible();

  // --- Dynamic independent practice now takes the place of the deleted
  // "Selvstændig opgave" blocks. Temporary, self-cleaning approval.
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@negative-numbers-batch-g1.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Regning med negative tal");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
