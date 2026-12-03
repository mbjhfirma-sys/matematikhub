import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "interest-compound.year-by-year.v1";
const GENERATOR_VERSION = "interest-compound-year-by-year-v1";

/**
 * Real-browser verification of HF-MAT-C-08-02 as the seventh
 * representative lesson (financial mathematics) for the "PLATFORM-WIDE
 * EDUCATIONAL EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix
 * the generic structured_task architecture" priority. Unlike every
 * earlier representative lesson, this one was never imported through
 * the generic package pipeline — confirmed directly, it had exactly one
 * stored block (the video) before this pass, with everything else
 * (the real, already-ANIMATED `interest-timeline.compound-growth.v1`
 * teaching activity, and the already-approved, already-misconception-
 * hooked `interest-compound.year-by-year.v1` dynamic family) already
 * synthesized automatically. This fix is purely additive: a worked
 * example and a reasoning check, filling in the two activity types this
 * lesson had none of. No family code changed, so production's own
 * approval stays exactly as valid as before this commit; a temporary
 * null-contentHash approval is still inserted here for the same
 * toolchain reason the other specs document.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-08-02 via the real Mine kurser chapter journey: new worked example, new reasoning check (distinct from the family's own existing hook), the already-animated exploration, and the already-approved independent practice", async ({ page }) => {
  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@interest-compound-representative-lesson.spec.ts",
      notes: "Temporary, test-only approval (null contentHash, bypasses the toolchain-dependent hash check) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await signUpTestUser(page, "interest-compound-rep-e2e");

    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-08-02")).limit(1);
    if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-08-02 or its chapterId not found");

    await page.goto(`/chapters/${lesson.chapterId}`);
    const container = await openLessonAccordion(page, "Rentes rente");

    // --- New worked example: a real, passive demonstration of the
    // year-by-year table AND the compound-vs-withdrawn comparison —
    // neither existed as a step at all before this pass.
    await selectStep(container, "Løst eksempel");
    await expect(page.getByText(/1210 kr \+ 10 % af 1210 kr = 1210 \+ 121 = 1331 kr/)).toBeVisible();
    await expect(page.getByText(/266,20 − 260 = 6,20 kr/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

    // --- New reasoning check: deliberately targets the SECOND
    // manuscript example (compounding vs. withdrawing), not the first —
    // the first is already covered by the family's own existing
    // misconception hook and the teaching activity's own comparison bars.
    await selectStep(container, "Forstå hvorfor");
    await expect(page.getByText(/200 kr\. vokser til 266,20 kr\. efter 3 år/)).toBeVisible();
    await page.getByText("Fordi renten, når den bliver stående, selv begynder at give rente", { exact: false }).click();
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText(/rentes-rente-effekten over disse 3 år/)).toBeVisible();

    // --- The already-animated exploration (built in an earlier batch
    // this session) — confirms it's still reachable as this lesson's
    // real exploration step.
    await selectStep(container, "Udforsk");
    await expect(page.getByRole("button", { name: "Afspil opbygningen år for år" })).toBeVisible();

    // --- The already-approved independent practice.
    await selectStep(container, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
