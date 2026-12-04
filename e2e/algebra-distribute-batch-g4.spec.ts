import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "algebra-expand.distribute.v1";
const GENERATOR_VERSION = "algebra-expand-v1";

/**
 * Real-browser verification of HF-MAT-C-04-04 ("Multiplikation ind i
 * parenteser") as part of Priority G's fourth scaling batch
 * (migrate-batch-g4.ts). Its dynamic widget (GeneratedExpressionExercise)
 * is a MathLive math-field, not a plain text input — typing into it and
 * grading the result is already exhaustively covered by the pre-existing
 * generated-algebra-expression.spec.ts, so this spec only confirms the
 * math-field itself renders where the deleted blocks were.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-04-04 via the real Mine kurser chapter journey: worked example (every term inside the parenthesis must be multiplied), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "algebra-distribute-g4-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-04-04")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-04-04 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Multiplikation ind i parenteser");

  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/−6x\+8−2 = −6x\+6/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Skal man gange faktoren udenfor parentesen med ALLE led/)).toBeVisible();
  await page.getByText("Alle led — hvis man kun ganger det første led", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/−6x\+6, mens den forkerte genvej/)).toBeVisible();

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
      reviewer: "e2e-test-temporary@algebra-distribute-batch-g4.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Multiplikation ind i parenteser");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.locator("math-field")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
