import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "percentage-calculate.of-quantity.v1";
const GENERATOR_VERSION = "percentage-calculate-of-quantity-v1";

/**
 * Real-browser verification of HF-MAT-C-07-02 as the sixth representative
 * lesson (percentages) for the "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND
 * CONTENT QUALITY OVERHAUL" directive's "fix the generic structured_task
 * architecture" priority — same discipline as the five earlier specs.
 * Both the teaching activity (`percentage-bar.part-whole.v1`) and the
 * dynamic family (`percentage-calculate.of-quantity.v1`, which ALREADY
 * had its own misconception hook before this pass) were already
 * registered/approved; no family code changed in this batch. Still
 * inserts a temporary null-contentHash approval here for the same
 * toolchain reason the other specs document.
 */

// Only click when not already expanded — see the other representative-
// lesson specs' own comment on this.
async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-07-02 via the real Mine kurser chapter journey: worked example (incl. rabat vs. ny pris), a genuinely new reasoning check, and no duplicated exploration/independent-practice steps", async ({ page }) => {
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@percentage-calculate-representative-lesson.spec.ts",
      notes: "Temporary, test-only approval (null contentHash, bypasses the toolchain-dependent hash check) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await signUpTestUser(page, "percentage-rep-e2e");

    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-07-02")).limit(1);
    if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-07-02 or its chapterId not found");

    await page.goto(`/chapters/${lesson.chapterId}`);
    const container = await openLessonAccordion(page, "Beregning af en procentdel");

    // --- No duplicated generic blocks.
    await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

    // --- Worked example: a real, passive demonstration, including the
    // rabat-vs-ny-pris distinction the structured_task blocks never
    // explained (even though "Guidet øvelse" already asks for both
    // correctly — this adds the WHY).
    await selectStep(container, "Løst eksempel");
    await expect(page.getByText(/0,20 · 500 kr = 100 kr/)).toBeVisible();
    await expect(page.getByText(/den nye pris er 350 kr − 42 kr = 308 kr, IKKE 42 kr/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

    // --- Reasoning check: a genuinely different misconception from the
    // family's own existing hook (forgot ÷100 / used ÷10) — this one
    // targets confusing the discount amount with the new price.
    await selectStep(container, "Forstå hvorfor");
    await expect(page.getByText(/En vare koster 350 kr\. og får 12 % rabat/)).toBeVisible();
    await page.getByText("308 kr. — helheden (350 kr.) minus rabatbeløbet", { exact: false }).click();
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText(/to forskellige tal/)).toBeVisible();

    // --- Real interactive exploration (pre-existing teaching activity),
    // now the ONLY exploration step.
    await selectStep(container, "Udforsk");
    await expect(page.getByText(/Prøv selv: skift procentdelen/)).toBeVisible();

    // --- Real independent practice (pre-existing, already-approved
    // dynamic family), now the ONLY independent-practice step.
    await selectStep(container, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
