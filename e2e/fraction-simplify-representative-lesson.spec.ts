import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "fraction-simplify.reduce.v1";
const GENERATOR_VERSION = "fraction-simplify-v1";

/**
 * Real-browser verification of HF-MAT-C-02-02 as the second representative
 * lesson (fractions) for the "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND
 * CONTENT QUALITY OVERHAUL" directive's "fix the generic structured_task
 * architecture" priority — navigated through the actual Mine kurser
 * chapter journey, same discipline as the HF-MAT-C-01-02 spec. This
 * lesson already had a registered teaching activity
 * (`fraction-equivalence.explore.v1`) and an approved dynamic family
 * (`fraction-simplify.reduce.v1`) BEFORE this pass — the fix here is
 * removing the 7 blocks that duplicated what those two already
 * synthesize automatically, converting the worked example to a real
 * `worked_example`, and adding a reasoning check. No family code changed
 * in this batch, so production's own approval (recorded by whatever
 * process originally approved it) stays exactly as valid as before this
 * commit — the family's inputs are byte-identical.
 *
 * Still inserts its OWN temporary approval here (same pattern as the
 * HF-MAT-C-01-02 spec), because `content-hash.ts` hashes
 * `gradeAnswerField`/`gradeExactFraction` by `.toString()`
 * UNCONDITIONALLY — for every family, not only ones with a
 * `buildMisconceptionFeedbackDa` hook — so a hash computed by this
 * spec's own `tsx`-run tooling does not match the real, Turbopack-
 * compiled dev server's hash for the SAME, unchanged family (confirmed
 * directly: the first version of this spec called the real
 * `approveFamily()` and still got "stale" against the running isolated
 * server). A null-contentHash row sidesteps the comparison entirely.
 */

// Accordions are not mutually exclusive — the chapter's first lesson
// stays open by default (ChapterPlayer's own "resume on the first Afsnit"
// behavior) even after opening a different one. A lesson still on the
// generic package template can have a step with the EXACT SAME title
// (e.g. "Løst eksempel") as the lesson under test, so selecting "the
// first button with this name" anywhere on the page is not reliable —
// confirmed directly (this collided with HF-MAT-C-02-01's own "Løst
// eksempel" step before this fix). The accordion's header button and its
// own step list share one direct parent (`AfsnitAccordion`'s own
// wrapping <div>), so scoping to that parent via `xpath=..` reliably
// isolates this lesson's steps from every other lesson's.
// Only click when not already expanded — a lesson that is its own
// chapter's first one starts expanded by default (ChapterPlayer's
// "resume on the first Afsnit"), and an unconditional click would
// toggle it CLOSED instead (confirmed directly for a different lesson).
async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-02-02 via the real Mine kurser chapter journey: worked example, reasoning check, and no duplicated exploration/independent-practice steps", async ({ page }) => {
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@fraction-simplify-representative-lesson.spec.ts",
      notes: "Temporary, test-only approval (null contentHash, bypasses the toolchain-dependent hash check) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await signUpTestUser(page, "fraction-simplify-rep-e2e");

    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-02-02")).limit(1);
    if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-02-02 or its chapterId not found");

    await page.goto(`/chapters/${lesson.chapterId}`);
    const container = await openLessonAccordion(page, "Forkortelse og forlængelse af brøker");

    // --- No duplicated generic blocks, scoped to THIS lesson's own step
    // list (other, not-yet-migrated lessons in the same chapter still have
    // their own "Selvstændig opgave" blocks — a page-wide check would be a
    // false failure).
    await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

    // --- Worked example: a real, passive demonstration, including the
    // manuscript's own counter-example (only dividing the numerator).
    await selectStep(container, "Løst eksempel");
    await expect(page.getByText(/For at forkorte en brøk skal tæller og nævner divideres med det SAMME tal/)).toBeVisible();
    await expect(page.getByText(/1\/4 er IKKE det samme tal som 2\/4/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

    // --- Reasoning check: the lesson's own named misconception.
    await selectStep(container, "Forstå hvorfor");
    await expect(page.getByText(/kun at dividere tælleren med 2/)).toBeVisible();
    await page.getByText("1/4 er ikke det samme som 2/4", { exact: false }).click();
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText(/to forskellige tal/)).toBeVisible();

    // --- Real interactive exploration (pre-existing teaching activity,
    // now the ONLY exploration step — no generic duplicate alongside it).
    await selectStep(container, "Udforsk");
    await expect(page.getByText(/Prøv selv: forlæng en brøk/)).toBeVisible();

    // --- Real independent practice (pre-existing, already-approved dynamic
    // family, now the ONLY independent-practice step).
    await selectStep(container, "Øv dig — ny opgave hver gang");
    await expect(page.getByText(/Forkort brøken \d+\/\d+ så meget som muligt/)).toBeVisible();
    await expect(page.getByPlaceholder("tæller")).toBeVisible();
    await expect(page.getByPlaceholder("nævner")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
