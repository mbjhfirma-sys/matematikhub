import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "fraction-meaning.visualize.v1";
const GENERATOR_VERSION = "fraction-meaning-v1";

/**
 * Real-browser verification of HF-MAT-C-02-01 ("Hvad er en brøk?") as part
 * of Priority G's first scaling batch (migrate-batch-g1.ts). This lesson is
 * its own chapter's first lesson, so ChapterPlayer starts its accordion
 * already expanded — the shared helper below only clicks when not already
 * expanded, same fix applied retroactively to every earlier representative-
 * lesson spec after that exact bug was first found.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-02-01 via the real Mine kurser chapter journey: worked example (numerator > denominator is valid; denominator 0 is not), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "fraction-meaning-g1-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-02-01")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-02-01 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Hvad er en brøk\\?");

  // --- No duplicated generic blocks.
  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  // --- Worked example: real, passive demonstration.
  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/Tælleren kan godt være STØRRE end nævneren/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  // --- Reasoning check: the same point, as a question.
  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Hvad betyder det, at nævneren i en brøk er 0/)).toBeVisible();
  await page.getByText("Brøken er ikke defineret", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/Brøkstregen betyder division/)).toBeVisible();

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
      reviewer: "e2e-test-temporary@fraction-meaning-batch-g1.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Hvad er en brøk\\?");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    // UNIFIED LEARNING EXPERIENCE directive §10: HF-MAT-C-02-01 now has a
    // curated sequence (curated-sequences.ts), so resolving which family
    // this step needs chains an extra approval-aware lookup (slot's own
    // family, then the lesson-wide fallback, since only visualize is
    // approved here) before the instance itself is fetched — a longer,
    // but still brief, "Henter øvelse…" than the default timeout assumes.
    await expect(page.getByPlaceholder("tæller")).toBeVisible({ timeout: 10000 });
    await expect(page.getByPlaceholder("nævner")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
