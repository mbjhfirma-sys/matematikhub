import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "fraction-algebra.simplify.v1";
const GENERATOR_VERSION = "fraction-algebra-v1";

/**
 * Real-browser verification of HF-MAT-C-02-07 ("Brøker med bogstaver")
 * as part of Priority G's third scaling batch (migrate-batch-g3.ts),
 * completing chapter "Brøkregning".
 *
 * The lesson's own manuscript note disproving (x+2)/x=2 by checking x=2
 * does not actually disprove anything (both the real value and the wrong
 * shortcut happen to give 2 at x=2 — a coincidental match, confirmed
 * directly by computing both sides). This batch's worked example and
 * reasoning check instead use x=4, where the real value (6/4=1,5) and
 * the wrong shortcut (2) genuinely disagree — the manuscript's own
 * underlying point (x is a term, not a factor, in x+2) is preserved;
 * only the specific disproving number was corrected.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-02-07 via the real Mine kurser chapter journey: worked example (a term in a sum is not a cancellable factor), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "fraction-algebra-g3-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-02-07")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-02-07 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Brøker med bogstaver");

  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/for x=4 er \(x\+2\)\/x = 6\/4 = 1,5/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Kan brøken \(x\+2\)\/x forkortes til 2/)).toBeVisible();
  await page.getByText("x er ikke en fælles faktor", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/ved x=4 er \(x\+2\)\/x=6\/4=1,5/)).toBeVisible();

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
      reviewer: "e2e-test-temporary@fraction-algebra-batch-g3.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Brøker med bogstaver");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder("tæller")).toBeVisible();
    await expect(page.getByPlaceholder("nævner")).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
