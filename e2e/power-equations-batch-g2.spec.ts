import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "power-equations.isolate-root.v1";
const GENERATOR_VERSION = "power-equations-v1";

/**
 * Real-browser verification of HF-MAT-C-03-06 ("Potensligninger") as
 * part of Priority G's second scaling batch (migrate-batch-g2.ts). This
 * family's dynamic widget (GeneratedPowerEquationExercise) renders ONE
 * input for an odd-order equation or TWO for an even-order one, randomly
 * per load (see generated-power-equation.spec.ts, which exhaustively
 * covers that branching already) — this spec only needs to confirm SOME
 * recognizable input renders where the deleted blocks were, so it
 * matches the placeholder loosely (/^x/) rather than picking a side.
 * `.first()` is required: the two-solution branch renders BOTH "x₁" and
 * "x₂" inputs at once, which is a strict-mode violation for a bare
 * getByPlaceholder (confirmed directly — the first full-suite run of
 * this spec happened to land on the two-solution branch and failed on
 * exactly this).
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-03-06 via the real Mine kurser chapter journey: worked example (x²=16 has two real solutions; only one may be physically meaningful), reasoning check, no duplicated independent-practice blocks, and the dynamic practice step in their place", async ({ page }) => {
  await signUpTestUser(page, "power-equations-g2-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-03-06")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-03-06 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Potensligninger");

  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(0);

  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/x = ±√16 = ±4/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Hvorfor skriver man ofte kun x=4 som svar til x²=16/)).toBeVisible();
  await page.getByText("ikke giver fysisk mening", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/to reelle løsninger: x=4 og x=−4/)).toBeVisible();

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
      reviewer: "e2e-test-temporary@power-equations-batch-g2.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await page.reload();
    const reopened = await openLessonAccordion(page, "Potensligninger");
    await selectStep(reopened, "Øv dig — ny opgave hver gang");
    await expect(page.getByPlaceholder(/^x/).first()).toBeVisible();
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
