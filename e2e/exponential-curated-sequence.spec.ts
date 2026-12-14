import { test, expect, type Page } from "@playwright/test";
import { eq, desc } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * UNIFIED LEARNING EXPERIENCE directive §11 — exponential functions.
 * HF-MAT-C-11-06's own one eligible family (exponential-function.
 * evaluate.v1), reused across 3 slots per §9 — a TECHNICAL VERIFICATION
 * slice, not a completed student lesson. Proves the curated-sequence
 * engine on a numeric widget with a genuinely different mathematical
 * domain than every fraction/equation/triangle family exercised so far
 * (repeated-percentage growth, f(x)=b·(1+r)^x).
 *
 * Same temporary-approval discipline as every other generated-*.spec.ts.
 */
const FAMILY_ID = "exponential-function.evaluate.v1";
const GENERATOR_VERSION = "exponential-function-evaluate-v1";

let approvalRowId: string | null = null;

test.beforeAll(async () => {
  const before = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (before !== "unreviewed") {
    throw new Error(`refusing to run: ${FAMILY_ID}@${GENERATOR_VERSION} is already "${before}", not "unreviewed"`);
  }
  const [inserted] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@exponential-curated-sequence.spec.ts",
      notes: "Temporary, test-only approval — removed in afterAll. Not a real production publication decision.",
    })
    .returning({ id: exerciseFamilyApprovals.id });
  approvalRowId = inserted.id;
});

test.afterAll(async () => {
  if (approvalRowId) {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approvalRowId));
  }
  const after = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (after !== "unreviewed") {
    throw new Error(`cleanup failed: ${FAMILY_ID}@${GENERATOR_VERSION} is "${after}" after teardown, expected "unreviewed"`);
  }
});

const CATALOGUE_CODE = "HF-MAT-C-11-06";

async function getLessonId(): Promise<string> {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);
  return lesson.id;
}

/** Reads the real generated instance's own params straight from the
 * database (b, percentSigned, x) rather than parsing the prompt's
 * Danish-currency-formatted text, and independently recomputes
 * f(x)=b·(1+r)^x — a different code path than buildAnswerKey's own. */
async function answerExponentialStep(page: Page, lessonId: string) {
  await expect(page.getByPlaceholder("Dit svar")).toBeVisible({ timeout: 10000 });

  const [instance] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.lessonId, lessonId)).orderBy(desc(exerciseInstances.createdAt)).limit(1);
  const params = instance?.params as { b: number; percentSigned: number; x: number } | undefined;
  if (!params) throw new Error(`no generated instance/params found for ${CATALOGUE_CODE}`);

  const a = 1 + params.percentSigned / 100;
  const expected = Math.round(params.b * Math.pow(a, params.x) * 100) / 100;

  await page.getByPlaceholder("Dit svar").fill(expected.toFixed(2));
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  // The grading signal, not "Næste opgave" — the LAST slot's correct
  // submission goes straight to the round-completion screen instead,
  // which never shows a "Næste opgave" button at all.
  await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
}

test("HF-MAT-C-11-06's guided-practice round serves exponential-function.evaluate.v1 three times, finishing at 3", async ({ page }) => {
  await signUpTestUser(page, "exponential-curated-seq-e2e");
  const lessonId = await getLessonId();
  await page.goto(`/lessons/${lessonId}/explore`);

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await expect(lastStep).toBeVisible();
  await lastStep.click();
  await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();

  await expect(page.getByText("Spørgsmål 1 af 3")).toBeVisible();
  await answerExponentialStep(page, lessonId);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 2 af 3")).toBeVisible();
  await answerExponentialStep(page, lessonId);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 3 af 3")).toBeVisible();
  await answerExponentialStep(page, lessonId);

  await expect(page.getByText("Du nåede målet: 3 opgaver gennemført.")).toBeVisible();
});
