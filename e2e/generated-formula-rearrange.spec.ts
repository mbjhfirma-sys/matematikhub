import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for formula-rearrange.isolate-linear.v1
 * (HF-MAT-C-06-03) — the first family in this codebase whose answer is
 * graded as a full EQUATION ("h = A/b") typed into one MathLive
 * math-field, not a bare expression. This exact shape is what caught a
 * real bug in the shared `numericEquivalentOverSamples` grader this
 * pass (two independent variables collapsing to the same sampled value,
 * including 0 — a division by zero that silently failed even the exact
 * correct answer); this spec proves the fix holds in a real browser,
 * not just in the unit tests that first caught it.
 */
const FAMILY = { familyId: "formula-rearrange.isolate-linear.v1", generatorVersion: "formula-rearrange-v1" };

let approvalRowId: string;

test.beforeAll(async () => {
  const before = await getFamilyApprovalStatus(FAMILY.familyId, FAMILY.generatorVersion);
  if (before !== "unreviewed") {
    throw new Error(`refusing to run: ${FAMILY.familyId}@${FAMILY.generatorVersion} is already "${before}", not "unreviewed"`);
  }
  const [inserted] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY.familyId,
      generatorVersion: FAMILY.generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@generated-formula-rearrange.spec.ts",
      notes: "Temporary, test-only approval — removed in afterAll. Not a real production publication decision.",
    })
    .returning({ id: exerciseFamilyApprovals.id });
  approvalRowId = inserted.id;
});

test.afterAll(async () => {
  await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approvalRowId));
  const after = await getFamilyApprovalStatus(FAMILY.familyId, FAMILY.generatorVersion);
  if (after !== "unreviewed") {
    throw new Error(`cleanup failed: ${FAMILY.familyId}@${FAMILY.generatorVersion} is "${after}" after teardown, expected "unreviewed"`);
  }
});

test("formula-rearrange.isolate-linear.v1: typing the rearranged equation into the math-field is graded correct, a wrong one is rejected", async ({ page }) => {
  await signUpTestUser(page, "formula-rearrange-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-06-03")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-06-03 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await lastStep.click();

  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const mathField = page.locator("math-field");
  await expect(mathField).toBeVisible();

  // Both random templates reduce to a short answer we can derive purely
  // from the displayed prompt text, independent of server internals.
  const isProduct = /beskriver et rektangels areal/.test(prompt);
  const [, resultLetter] = prompt.match(/Formlen (\w+) =/) ?? [];
  if (!resultLetter) throw new Error(`could not parse formula-rearrange prompt: ${prompt}`);

  let wrongAnswer: string;
  let correctAnswer: string;
  if (isProduct) {
    wrongAnswer = `h=${resultLetter}+b`;
    correctAnswer = `h=${resultLetter}/b`;
  } else {
    const [, coefficientText] = prompt.match(/\+\s*(\d+)x/) ?? [];
    if (!coefficientText) throw new Error(`could not parse the coefficient out of prompt: ${prompt}`);
    wrongAnswer = `x=(${resultLetter}-a)*${coefficientText}`;
    correctAnswer = `x=(${resultLetter}-a)/${coefficientText}`;
  }
  await mathField.evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), wrongAnswer);
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).not.toBeVisible();

  await mathField.evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), correctAnswer);
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

  // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer must
  // NOT complete the whole guided-practice activity — only reaching the
  // round's own target does. The continuation banner proves this answer
  // really was graded and recorded; the step itself stays "not done".
  await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
  await stepButtons.first().click();
  await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
});
