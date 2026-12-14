import { test, expect, type Page } from "@playwright/test";
import { eq, desc } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * UNIFIED LEARNING EXPERIENCE directive §11 — statistics. HF-MAT-C-19-18's
 * own one eligible family (statistics-boxplot.construct.v1— its lesson
 * context also names statistics-quartiles.quartile-set.v1, but that
 * family's own supportedLessonCodes does not include 19-18, a pre-existing
 * inconsistency confirmed via isFamilyEligibleForLesson and left
 * uncorrected, out of this directive's scope), reused across 3 slots per
 * §9 — a TECHNICAL VERIFICATION slice, not a completed student lesson.
 * Proves the curated-sequence engine with an interactive construction
 * widget (keyboard-nudge 5 landmarks into place on a real SVG board),
 * same interaction shape as e2e/statistical-chart-board.spec.ts's own
 * standalone (non-curated) check of this exact family.
 *
 * Same temporary-approval discipline as every other generated-*.spec.ts.
 */
const FAMILY_ID = "statistics-boxplot.construct.v1";
const GENERATOR_VERSION = "statistics-boxplot-construct-v1";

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
      reviewer: "e2e-test-temporary@statistics-curated-sequence.spec.ts",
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

const CATALOGUE_CODE = "HF-MAT-C-19-18";

async function getLessonId(): Promise<string> {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);
  return lesson.id;
}

/** Reads the real generated instance's own params straight from the
 * database, same technique as e2e/statistical-chart-board.spec.ts — this
 * widget has no text rendering of min/Q1/median/Q3/max to parse off the
 * page, only the board and the nudge buttons. */
async function answerBoxplotStep(page: Page, lessonId: string) {
  const board = page.locator('div[role="img"]').first();
  await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

  const [instance] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.lessonId, lessonId)).orderBy(desc(exerciseInstances.createdAt)).limit(1);
  const params = instance?.params as { min: number; q1: number; median: number; q3: number; max: number } | undefined;
  if (!params) throw new Error(`no generated instance/params found for ${CATALOGUE_CODE}`);

  for (const [label, value] of [
    ["min", params.min],
    ["Q1", params.q1],
    ["median", params.median],
    ["Q3", params.q3],
    ["max", params.max],
  ] as const) {
    const rightButton = page.getByRole("button", { name: `Flyt ${label} til højre` });
    for (let i = 0; i < value; i++) await rightButton.click();
  }
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  // The grading signal, not "Næste opgave" — the LAST slot's correct
  // submission goes straight to the round-completion screen instead,
  // which never shows a "Næste opgave" button at all.
  await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
}

test("HF-MAT-C-19-18's guided-practice round serves statistics-boxplot.construct.v1 three times, finishing at 3", async ({ page }) => {
  await signUpTestUser(page, "statistics-curated-seq-e2e");
  const lessonId = await getLessonId();
  await page.goto(`/lessons/${lessonId}/explore`);

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await expect(lastStep).toBeVisible();
  await lastStep.click();
  await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();

  await expect(page.getByText("Spørgsmål 1 af 3")).toBeVisible();
  await answerBoxplotStep(page, lessonId);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 2 af 3")).toBeVisible();
  await answerBoxplotStep(page, lessonId);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 3 af 3")).toBeVisible();
  await answerBoxplotStep(page, lessonId);

  await expect(page.getByText("Du nåede målet: 3 opgaver gennemført.")).toBeVisible();
});
