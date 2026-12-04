import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "algebra-basics.identify-terms.v1";
const GENERATOR_VERSION = "algebra-basics-identify-terms-v1";

/**
 * Real-browser verification of HF-MAT-C-04-02 ("Algebraiske udtryk") as
 * part of Priority G's fourth scaling batch (migrate-batch-g4.ts),
 * starting chapter "Algebra og bogstavregning"'s remaining lessons.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-04-02 via the real Mine kurser chapter journey: worked example (3x means 3 times x, not 3 plus x), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "algebra-terms-g4-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-04-02")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-04-02 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Algebraiske udtryk");

  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/3x betyder 3·x \(IKKE 3\+x\)/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Betyder 3x det samme som 3\+x\?/)).toBeVisible();
  await page.getByText("gangetegnet er bare udeladt", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/3x=15, men 3\+x=8/)).toBeVisible();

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
      reviewer: "e2e-test-temporary@algebra-terms-batch-g4.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Algebraiske udtryk");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
