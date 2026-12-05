import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "number-line.integer-arithmetic.v1";
const GENERATOR_VERSION = "number-line-integer-v1";

/**
 * Real-browser verification of HF-MAT-C-01-02 as the first representative
 * lesson for the "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND CONTENT QUALITY
 * OVERHAUL" directive's "fix the generic structured_task architecture"
 * priority — navigated through the ACTUAL Mine kurser journey
 * (/chapters/[chapterId], via ChapterPlayer), not the /explore shortcut,
 * per that directive's own explicit "verify through the actual Mine
 * kurser student journey" instruction. Confirms: the worked example is a
 * real passive demonstration (not a graded form); the guided exercise no
 * longer asks the confusing "compare start with an unrelated negative
 * number" question; the reasoning check targets the lesson's own named
 * misconception; the real interactive exploration and the real,
 * answer-protected independent-practice widget both actually appear as
 * steps (synthesized automatically, not duplicated alongside the old
 * generic blocks); and the misconception remediation this pass wired up
 * actually fires in the browser.
 *
 * Approval is inserted directly (same pattern as student-facing-
 * integration.spec.ts's own temporary test approval), not via
 * `approveFamily`: that function hashes `buildMisconceptionFeedbackDa`
 * via `.toString()`, which is toolchain-dependent — a hash computed by
 * this spec's own `tsx`-run tooling does not match the hash the real,
 * Turbopack-compiled dev server computes for the identical function,
 * which reads as "stale" rather than "approved" (confirmed directly via
 * a temporary diagnostic, since reverted). A null `contentHash` row
 * bypasses that comparison entirely — exactly this file's intended,
 * already-established use. This also means PRODUCTION needs a real
 * human re-approval through the actual Exercise Studio UI after this
 * family gained a misconception hook, not a script — recorded in the
 * ledger, not worked around here.
 */

// Accordions are not mutually exclusive — the chapter's first lesson
// stays open by default (ChapterPlayer's own "resume on the first Afsnit"
// behavior) even after opening a different one, and another, not-yet-
// migrated lesson in the same chapter can have a step with the exact
// same title (confirmed directly: this collided for the fractions
// representative-lesson spec). The accordion's header button and its own
// step list share one direct parent (`AfsnitAccordion`'s own wrapping
// <div>), so scoping to that parent via `xpath=..` reliably isolates
// this lesson's own steps from every other lesson's.
// Only click when not already expanded — a lesson that is its own
// chapter's first one starts expanded by default (ChapterPlayer's
// "resume on the first Afsnit"), and an unconditional click would
// toggle it CLOSED instead (confirmed directly for a different lesson).
async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

// Step buttons in the chapter sidebar are real <button> elements; the top
// navigation's "Udforsk" entry is a <Link> (role "link") — scoping to role
// "button" is what actually disambiguates them, not the text itself.
async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-01-02 via the real Mine kurser chapter journey: worked example, guided exercise, reasoning check, real exploration, and the answer-protected, remediation-wired independent practice", async ({ page }) => {
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@number-line-representative-lesson.spec.ts",
      notes: "Temporary, test-only approval (null contentHash, bypasses the toolchain-dependent hash check) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await signUpTestUser(page, "number-line-rep-e2e");

    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-01-02")).limit(1);
    if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-01-02 or its chapterId not found");

    await page.goto(`/chapters/${lesson.chapterId}`);
    const container = await openLessonAccordion(page, "Tallinjen og negative tal");

    // --- No duplicated generic blocks, scoped to THIS lesson's own step
    // list (other, not-yet-migrated lessons in the same chapter still
    // have their own "Selvstændig opgave" blocks).
    await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

    // --- Worked example: a real, passive demonstration, never a graded form.
    await selectStep(container, "Løst eksempel");
    await expect(page.getByText(/Start ved −2 på tallinjen, og flyt 5 skridt til højre/)).toBeVisible();
    await expect(page.getByText(/Sammenlign nu −6 og −2/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

    // --- Guided exercise: the rewritten, coherent prompt — never the old
    // "indsæt tegn mellem -4 og -7" unmotivated comparison.
    await selectStep(container, "Guidet øvelse");
    await expect(page.getByText(/Sammenlign til sidst de to landingspunkter/)).toBeVisible();
    await expect(page.getByText(/mellem -4 og -7/)).toHaveCount(0);

    // --- Reasoning check: the lesson's own named misconception.
    await selectStep(container, "Forstå hvorfor");
    await expect(page.getByText(/Hvorfor er −1 større end −4/)).toBeVisible();
    await page.getByText("Fordi −1 ligger længere til højre på tallinjen end −4", { exact: false }).click();
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText(/På tallinjen afgøres et tals størrelse af dets position/)).toBeVisible();

    // --- Real interactive exploration (synthesized teaching_explore step) —
    // confirms it's the ACTUAL production widget, not static text: toggling
    // mode changes the displayed explanation.
    await selectStep(container, "Udforsk");
    await expect(page.getByText(/Prøv selv: flyt dig på tallinjen/)).toBeVisible();
    await page.getByRole("button", { name: "Sammenligning" }).click();
    await expect(page.getByText(/ligger længst til højre på tallinjen, så .* er størst/)).toBeVisible();

    // --- Real, answer-protected independent practice (synthesized
    // generated_practice step) — the dynamic family's own widget, not a
    // duplicated "Selvstændig opgave" block (those 6 were deleted).
    await selectStep(container, "Øv dig — ny opgave hver gang");
    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const promptText = (await promptLocator.textContent()) ?? "";

    const movementMatch = promptText.match(/start ved \(?(-?\d+)\)?\s+og udregn/);
    if (movementMatch) {
      // Movement template: the pre-answer diagram must show the start point
      // ONLY — never the exact landing tick (the confirmed answer-leak this
      // pass fixed).
      await expect(page.locator("svg[aria-label*='med startpunktet']")).toBeVisible();
      await expect(page.locator("svg[aria-label*='der viser bevægelse fra']")).toHaveCount(0);

      // Two deliberately wrong answers (the start point unchanged, not the
      // landing point) should trigger the real misconception panel.
      const start = Number(movementMatch[1]);
      const input = page.getByPlaceholder("Dit svar");
      await input.fill(String(start));
      await page.getByRole("button", { name: "Tjek svar" }).click();
      await input.fill(String(start));
      await page.getByRole("button", { name: "Tjek svar" }).click();
      await expect(page.getByText(/Ikke helt rigtigt endnu|forkert retning|usikker/)).toBeVisible();

      // --- Engineering-efficiency-and-architecture-correction directive
      // §1: the student can also answer BY INTERACTING WITH THE NUMBER
      // LINE itself, not only by typing — the nudge buttons and the text
      // field drive the exact same underlying value, so moving one updates
      // the other. The interactive marker (an ARIA slider on the diagram)
      // only appears once a value exists — it does here, since `input`
      // still holds the last submitted value.
      await expect(page.getByRole("slider", { name: "Dit svar på tallinjen" })).toBeVisible();
      await expect(input).toHaveValue(String(start));
      await page.getByRole("button", { name: "Flyt svar til højre" }).click();
      await expect(input).toHaveValue(String(start + 1));
      await page.getByRole("button", { name: "Flyt svar til venstre" }).click();
      await page.getByRole("button", { name: "Flyt svar til venstre" }).click();
      await expect(input).toHaveValue(String(start - 1));
      await expect(page.getByRole("slider", { name: "Dit svar på tallinjen" })).toHaveAttribute("aria-valuenow", String(start - 1));
    } else {
      // Compare template: both points are legitimately shown (the taught
      // method), so just confirm the widget rendered a real question.
      await expect(page.getByText(/Hvilket af de to tal er størst/)).toBeVisible();
    }
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
