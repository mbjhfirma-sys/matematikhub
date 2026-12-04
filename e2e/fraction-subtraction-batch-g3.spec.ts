import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "fraction-arithmetic.subtraction.v1";
const GENERATOR_VERSION = "fraction-arithmetic-v1";

/**
 * Real-browser verification of HF-MAT-C-02-04 ("Subtraktion af brøker")
 * as part of Priority G's third scaling batch (migrate-batch-g3.ts).
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-02-04 via the real Mine kurser chapter journey: worked example (a fraction subtraction can go negative), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "fraction-subtraction-g3-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-02-04")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-02-04 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Subtraktion af brøker");

  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/1\/4 − 3\/4 = \(1−3\)\/4 = −2\/4/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Kan resultatet af en brøksubtraktion blive negativt\?/)).toBeVisible();
  await page.getByText("ligesom med almindelige tal", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/−1\/2\+3\/4=1\/4/)).toBeVisible();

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
      reviewer: "e2e-test-temporary@fraction-subtraction-batch-g3.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Subtraktion af brøker");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("tæller")).toBeVisible();
    await expect(page.getByPlaceholder("nævner")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
