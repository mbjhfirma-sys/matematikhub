import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "algebra-basics.combine-like-terms.v1";
const GENERATOR_VERSION = "algebra-reduce-v1";

/**
 * Real-browser verification of HF-MAT-C-04-03 as the fourth representative
 * lesson (algebra) for the "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND
 * CONTENT QUALITY OVERHAUL" directive's "fix the generic structured_task
 * architecture" priority — same discipline as the three earlier specs.
 * Narrower than those: no teaching activity exists yet for algebra, so
 * this lesson's "Udforsk" step is still the OLD generic structured_task
 * block (a real, confirmed, deliberately NOT fixed instance of the
 * directive's own "merely renamed generic form" complaint — recorded in
 * the ledger, not silently patched here), confirmed still present rather
 * than asserted away. No family code changed, so production's own
 * approval stays exactly as valid as before this commit; a temporary
 * null-contentHash approval is still inserted here for the same
 * toolchain reason the other specs document.
 */

// Only click when not already expanded — see the other representative-
// lesson specs' own comment on this (a chapter's first lesson starts
// expanded by default).
async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-04-03 via the real Mine kurser chapter journey: worked example (incl. the unlike-terms counter-example), reasoning check, and no duplicated independent-practice steps", async ({ page }) => {
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@algebra-reduce-representative-lesson.spec.ts",
      notes: "Temporary, test-only approval (null contentHash, bypasses the toolchain-dependent hash check) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await signUpTestUser(page, "algebra-reduce-rep-e2e");

    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-04-03")).limit(1);
    if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-04-03 or its chapterId not found");

    await page.goto(`/chapters/${lesson.chapterId}`);
    const container = await openLessonAccordion(page, "Reduktion af algebraiske udtryk");

    // --- No duplicated generic independent-practice blocks.
    await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

    // --- Worked example: a real, passive demonstration, including the
    // unlike-terms counter-example and the substitution-check method —
    // neither of which any structured_task block ever covered.
    await selectStep(container, "Løst eksempel");
    await expect(page.getByText(/4x \+ 7 \+ 2x − 3 = \(4x \+ 2x\) \+ \(7 − 3\) = 6x \+ 4/)).toBeVisible();
    await expect(page.getByText(/2x og 3y er IKKE ens led/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

    // --- Reasoning check: the lesson's own named misconception.
    await selectStep(container, "Forstå hvorfor");
    await expect(page.getByText(/Kan 3x \+ 5 reduceres til 8x\?/)).toBeVisible();
    await page.getByText("3x og 5 er ikke ens led", { exact: false }).click();
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText(/3x og 5 er forskellige slags led/)).toBeVisible();

    // --- "Udforsk" still exists and is still the old generic form — a
    // confirmed, honest gap (no teaching activity built for algebra yet
    // in this pass), not silently hidden.
    await selectStep(container, "Udforsk");
    await expect(page.getByRole("button", { name: "Tjek svar" })).toBeVisible();

    // --- Real independent practice (pre-existing, already-approved
    // dynamic family), now the ONLY instance of that role.
    await selectStep(container, "Øv dig — ny opgave hver gang");
    await expect(page.getByText(/^Reducér udtrykket:/)).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
