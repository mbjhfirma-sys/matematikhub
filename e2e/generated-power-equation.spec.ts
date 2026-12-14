import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for GeneratedPowerEquationExercise
 * (power-equations.isolate-root.v1, HF-MAT-C-03-06) — the one genuinely
 * new widget introduced by the HF-MAT-C-03 (powers and roots) chapter;
 * every other family in this chapter reuses the existing
 * GeneratedNumericExercise widget, already covered by
 * generated-arithmetic.spec.ts. Per-family mathematical correctness for
 * all 7 is exhaustively covered by tools/curriculum-pipeline/
 * verify-power-and-roots-families.ts and tests/power-and-roots.test.ts;
 * this spec's job is to prove the widget's ONE-input vs TWO-input
 * branching actually renders and grades correctly in a real browser —
 * which shape appears is random per page load (order 2 vs 3), so the
 * test branches on whichever one actually shows up, the same way other
 * generated-*.spec.ts files derive their answer from whatever the page
 * actually displays rather than forcing a seed.
 */
const FAMILY = { familyId: "power-equations.isolate-root.v1", generatorVersion: "power-equations-v1" };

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
      reviewer: "e2e-test-temporary@generated-power-equation.spec.ts",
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

test("power-equations.isolate-root.v1: solves whichever shape (one or two solutions) actually renders", async ({ page }) => {
  await signUpTestUser(page, "power-eq-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-03-06")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-03-06 not found");
  await page.goto(`/lessons/${lesson.id}/explore`);

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await lastStep.click();

  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  // "coefficient x^order + constant = rhs" (constant/sign formatting
  // handled by the family itself) — recover order, coefficient, constant
  // and rhs purely from the displayed text, independent of server internals.
  // The exponent now renders as a real <sup> (PLATFORM-WIDE MATHEMATICAL
  // RENDERING OPTIMIZATION directive), so `.textContent()` concatenates
  // "x" and the order digit directly with no literal "^" between them.
  const m = prompt.match(/Løs ligningen:\s*(\d*)x(\d)\s*(?:([+−])\s*(\d+))?\s*=\s*(-?\d+)/);
  if (!m) throw new Error(`could not parse power-equation prompt: ${prompt}`);
  const coefficient = m[1] ? Number(m[1]) : 1;
  const order = Number(m[2]) as 2 | 3;
  const constant = m[3] ? (m[3] === "−" ? -Number(m[4]) : Number(m[4])) : 0;
  const rhs = Number(m[5]);
  const k = (rhs - constant) / coefficient;
  const root = Math.round(Math.pow(Math.abs(k), 1 / order)) * Math.sign(k);

  if (order === 2) {
    await expect(page.getByText("Der er to løsninger")).toBeVisible();
    await page.getByLabel("x₁", { exact: true }).fill(String(root));
    await page.getByLabel("x₂", { exact: true }).fill(String(-root));
  } else {
    await page.getByLabel("x", { exact: true }).fill(String(root));
  }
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
