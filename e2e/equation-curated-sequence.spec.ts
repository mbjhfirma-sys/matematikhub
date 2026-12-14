import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * UNIFIED LEARNING EXPERIENCE directive §11 — "verify the mechanism
 * generalizes to contrasting topics" before §12's curriculum-wide rollout.
 * Equations/algebra: HF-MAT-C-05-06's own one eligible family
 * (linear-equation.two-step.v1), reused across 3 slots per §9 — a
 * TECHNICAL VERIFICATION slice (the directive's own explicit "2-4 slots is
 * acceptable for verification, not a completed student lesson"), proving
 * the curated-sequence engine with a widget shape (a math-field, multi-step
 * transcript) genuinely unlike any fraction widget. Also covers mid-round
 * resume (a round-scoped instance claim surviving a reload), which the
 * fraction pilot's own spec did not need to re-prove per topic — the resume
 * mechanism (instance-store.ts) is shared, not per-family.
 *
 * Same temporary-approval discipline as every other generated-*.spec.ts.
 */
const FAMILY_ID = "linear-equation.two-step.v1";
const GENERATOR_VERSION = "linear-equation-v1";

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
      reviewer: "e2e-test-temporary@equation-curated-sequence.spec.ts",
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

async function exploreUrl(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/explore`;
}

/** Parses "Løs ligningen: {a}x {+/−} {|b|} = {c}" (this family's own
 * buildPromptDa template) directly from the rendered page text. */
function parseEquation(promptText: string): { a: number; b: number; c: number } {
  const m = promptText.match(/Løs ligningen:\s*(-?\d+)x\s*([+−])\s*(\d+)\s*=\s*(-?\d+)/);
  if (!m) throw new Error(`could not parse generated prompt: ${promptText}`);
  const a = Number(m[1]);
  const b = m[2] === "+" ? Number(m[3]) : -Number(m[3]);
  const c = Number(m[4]);
  return { a, b, c };
}

async function setMathField(page: Page, value: string) {
  await page.locator("math-field").evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), value);
}

test("HF-MAT-C-05-06's guided-practice round serves linear-equation.two-step.v1 three times, resumes mid-round, finishing at 3", async ({ page }) => {
  await signUpTestUser(page, "equation-curated-seq-e2e");
  await page.goto(await exploreUrl("HF-MAT-C-05-06"));

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await expect(lastStep).toBeVisible();
  await lastStep.click();
  await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();

  await expect(page.getByText("Spørgsmål 1 af 3")).toBeVisible();
  const promptLocator = page.locator("main p.font-medium").first();
  await expect(promptLocator).toBeVisible({ timeout: 10000 });
  const promptText = (await promptLocator.textContent()) ?? "";
  const { a, b, c } = parseEquation(promptText);
  const solutionX = (c - b) / a;

  const mathField = page.locator("math-field");
  await expect(mathField).toBeVisible();

  // A wrong first step, to build a real transcript entry before the resume check.
  await setMathField(page, `x=${solutionX + 1}`);
  await page.getByRole("button", { name: "Tjek trin", exact: true }).click();
  await expect(page.locator("ol li")).toHaveCount(1);

  // Resume: reload mid-round, inside the curated sequence (round-scoped
  // instance claim), not just the plain /practice-dynamic path — the SAME
  // instance (same prompt) and the SAME partial transcript must survive.
  // LessonStepPath's active step is plain client-side useState(0) with no
  // persistence (LessonStepPath.tsx:69) — a reload always remounts at the
  // lesson's FIRST block, same as a brand-new visit, so re-entering the
  // practice stage needs the same step-button click as the initial visit.
  // What's actually under test is the SERVER-side round/instance resume
  // (instance-store.ts), not client-side stage memory.
  await page.reload();
  await lastStep.click();
  await expect(page.getByText("Spørgsmål 1 af 3")).toBeVisible();
  await expect(promptLocator).toHaveText(promptText);
  await expect(page.locator("ol li")).toHaveCount(1);

  // Complete step 1 with the correct step.
  await setMathField(page, `x=${solutionX}`);
  await page.getByRole("button", { name: "Tjek trin", exact: true }).click();
  await expect(page.getByRole("button", { name: "Næste opgave", exact: true })).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 2 af 3")).toBeVisible();
  const prompt2 = (await promptLocator.textContent()) ?? "";
  const eq2 = parseEquation(prompt2);
  await expect(mathField).toBeVisible();
  await setMathField(page, `x=${(eq2.c - eq2.b) / eq2.a}`);
  await page.getByRole("button", { name: "Tjek trin", exact: true }).click();
  await expect(page.getByRole("button", { name: "Næste opgave", exact: true })).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 3 af 3")).toBeVisible();
  const prompt3 = (await promptLocator.textContent()) ?? "";
  const eq3 = parseEquation(prompt3);
  await expect(mathField).toBeVisible();
  await setMathField(page, `x=${(eq3.c - eq3.b) / eq3.a}`);
  await page.getByRole("button", { name: "Tjek trin", exact: true }).click();

  await expect(page.getByText("Du nåede målet: 3 opgaver gennemført.")).toBeVisible();
});
