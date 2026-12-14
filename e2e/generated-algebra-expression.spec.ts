import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for GeneratedExpressionExercise — the one
 * genuinely new widget introduced by the HF-MAT-C-04 (algebra) chapter
 * (a MathLive `math-field`, reusing the exact element/LaTeX-reading
 * convention the OLDER static `StructuredTaskExercise.tsx` already
 * established). The three numeric families in this chapter reuse
 * GeneratedNumericExercise, already covered elsewhere. Per-family
 * mathematical correctness for all 7 is exhaustively covered by
 * tools/curriculum-pipeline/verify-algebra-families.ts and
 * tests/algebra.test.ts; this spec's job is to prove typing into a real
 * math-field and submitting actually grades correctly in a browser —
 * algebra-expand.distribute.v1 (HF-MAT-C-04-04) is the representative
 * case, parsed straight off the displayed prompt the same way other
 * generated-*.spec.ts files derive their answer from the page.
 */
const FAMILY = { familyId: "algebra-expand.distribute.v1", generatorVersion: "algebra-expand-v1" };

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
      reviewer: "e2e-test-temporary@generated-algebra-expression.spec.ts",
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

test("algebra-expand.distribute.v1: typing the expanded expression into the math-field is graded correct", async ({ page }) => {
  await signUpTestUser(page, "algebra-expr-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-04-04")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-04-04 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await lastStep.click();

  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  // "Gang parentesen ud og reducér: {factor}({b or empty}x{+/-c})"
  const m = prompt.match(/reducér:\s*(-?\d+)\((\d*)x\s*([+−])\s*(\d+)\)/);
  if (!m) throw new Error(`could not parse distribute prompt: ${prompt}`);
  const factor = Number(m[1]);
  const b = m[2] ? Number(m[2]) : 1;
  const c = m[3] === "−" ? -Number(m[4]) : Number(m[4]);
  const expandedB = factor * b;
  const expandedC = factor * c;
  const expanded = `${expandedB}x${expandedC >= 0 ? "+" : ""}${expandedC}`;

  const mathField = page.locator("math-field");
  await expect(mathField).toBeVisible();
  await mathField.evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), expanded);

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
