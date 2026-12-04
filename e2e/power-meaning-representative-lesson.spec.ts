import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "power-meaning.evaluate.v1";
const GENERATOR_VERSION = "power-meaning-v1";

/**
 * Real-browser verification of HF-MAT-C-03-01 as the third representative
 * lesson (powers and roots) for the "PLATFORM-WIDE EDUCATIONAL EXPERIENCE
 * AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — same discipline as the
 * HF-MAT-C-01-02/HF-MAT-C-02-02 specs. `power-meaning.evaluate.v1` and
 * `power-explore.repeated-multiplication.v1` were both already
 * registered/approved before this pass; no family code changed in this
 * batch, so production's own approval stays exactly as valid as before.
 * Still inserts a temporary, null-contentHash approval here for the same
 * toolchain reason the other two specs do (content-hash.ts hashes
 * gradeAnswerField/gradeExactFraction by `.toString()` unconditionally).
 */

// Accordions are not mutually exclusive — see the other two
// representative-lesson specs' own comment on this; scoping every step
// selection to this lesson's own accordion container (its header
// button's direct parent) avoids colliding with another, not-yet-
// migrated lesson's identically-titled step. This lesson is its own
// chapter's FIRST one, which ChapterPlayer opens by default ("resume on
// the first Afsnit") — unconditionally clicking the header would TOGGLE
// it closed instead of opening it, unlike the other two representative
// specs' lessons (both their chapters' second lesson, starting closed).
// Only click when not already expanded.
async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-03-01 via the real Mine kurser chapter journey: worked example (incl. the sign-rule distinction), reasoning check, and no duplicated exploration/independent-practice steps", async ({ page }) => {
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@power-meaning-representative-lesson.spec.ts",
      notes: "Temporary, test-only approval (null contentHash, bypasses the toolchain-dependent hash check) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await signUpTestUser(page, "power-meaning-rep-e2e");

    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-03-01")).limit(1);
    if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-03-01 or its chapterId not found");

    await page.goto(`/chapters/${lesson.chapterId}`);
    const container = await openLessonAccordion(page, "Hvad er en potens\\?");

    // --- No duplicated generic blocks, scoped to THIS lesson's own step list.
    await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

    // --- Worked example: a real, passive demonstration, including the
    // manuscript's own sign-rule distinction the structured_task blocks
    // never covered.
    await selectStep(container, "Løst eksempel");
    // Exponents now render as real superscripts (PLATFORM-WIDE MATHEMATICAL
    // RENDERING OPTIMIZATION directive) — the literal "^" character is gone
    // from the text content, so these assertions check the surrounding
    // text plus the presence of a real <sup> element, rather than a
    // caret-containing string.
    await expect(page.getByText(/= 2 · 2 · 2 · 2 = 16/)).toBeVisible();
    await expect(page.locator("sup", { hasText: "4" }).first()).toBeVisible();
    await expect(page.getByText(/fordi parentesen gør/)).toBeVisible();
    await expect(page.getByText(/minusset sættes først til bagefter/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

    // --- Reasoning check: the sign-rule misconception, a genuinely
    // different one from the family's own existing misconception hook
    // (which covers "multiplied grundtal·eksponent instead of
    // exponentiating").
    await selectStep(container, "Forstå hvorfor");
    const promptEl = page.getByText(/Hvad er −3/);
    await expect(promptEl).toBeVisible();
    await expect(promptEl.locator("sup")).toHaveText("2");
    await page.getByText("minusset hører ikke til grundtallet uden parentes", { exact: false }).click();
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText(/minusset ikke til grundtallet/)).toBeVisible();
    await expect(page.getByText(/= −\(9\) = −9/)).toBeVisible();

    // --- Real interactive exploration (the SAME PowerExplorer this
    // session already gave genuine step-by-step playback animation to,
    // in an earlier batch) — now the ONLY exploration step.
    await selectStep(container, "Udforsk");
    await expect(page.getByText(/Prøv selv: skift grundtal og eksponent/)).toBeVisible();

    // --- Real independent practice (pre-existing, already-approved
    // dynamic family), now the ONLY independent-practice step.
    await selectStep(container, "Øv dig — ny opgave hver gang");
    await expect(page.getByText(/^Beregn:/)).toBeVisible();
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
