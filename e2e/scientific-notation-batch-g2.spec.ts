import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "scientific-notation.convert.v1";
const GENERATOR_VERSION = "scientific-notation-v1";

/**
 * Real-browser verification of HF-MAT-C-03-07 ("Videnskabelig notation")
 * as part of Priority G's second scaling batch (migrate-batch-g2.ts),
 * completing chapter "Potenser og rødder".
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-03-07 via the real Mine kurser chapter journey: worked example (the exponent's sign is about magnitude, not whether the number itself is negative), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "scientific-notation-g2-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-03-07")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-03-07 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Videnskabelig notation");

  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  await selectStep(container, "Løst eksempel");
  // Exponents now render as real superscripts (PLATFORM-WIDE MATHEMATICAL
  // RENDERING OPTIMIZATION directive) — the "^" character is gone from
  // the text content.
  await expect(page.getByText(/−4\.800 = −4,8 · 10/)).toBeVisible();
  await expect(page.getByText(/er et NEGATIVT tal med en POSITIV eksponent/)).toBeVisible();
  await expect(page.locator("sup", { hasText: "3" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Hvad betyder det, at eksponenten i 7,2 · 10/)).toBeVisible();
  await expect(page.getByText(/er negativ\?/)).toBeVisible();
  await page.getByText("MINDRE end 1", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/et positivt, men meget lille tal/)).toBeVisible();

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
      reviewer: "e2e-test-temporary@scientific-notation-batch-g2.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Videnskabelig notation");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
