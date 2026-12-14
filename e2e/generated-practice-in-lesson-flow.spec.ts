import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Verifies the master-prompt requirement that dynamic delivery lives in the
 * REAL lesson flow (/explore via LessonStepPath), not only the separate
 * /practice-dynamic preview route — and that nothing changes for either
 * family while it remains unreviewed (the full existing e2e suite already
 * proves that case for both these lessons; this spec covers the positive
 * case: once approved, the step genuinely appears, renders, and completes).
 *
 * Same temporary-approval discipline as generated-triangle.spec.ts /
 * generated-equation.spec.ts — see that file's own comment. Both rows are
 * inserted together and removed together; each family's own status is
 * re-verified back to "unreviewed" before the suite finishes.
 */
const FAMILIES = [
  { familyId: "triangle-task.sin.right-triangle.v1", generatorVersion: "triangle-task-v1" },
  { familyId: "linear-equation.two-step.v1", generatorVersion: "linear-equation-v1" },
];

const approvalRowIds: string[] = [];

test.beforeAll(async () => {
  for (const f of FAMILIES) {
    const before = await getFamilyApprovalStatus(f.familyId, f.generatorVersion);
    if (before !== "unreviewed") {
      throw new Error(`refusing to run: ${f.familyId}@${f.generatorVersion} is already "${before}", not "unreviewed"`);
    }
  }
  for (const f of FAMILIES) {
    const [inserted] = await db
      .insert(exerciseFamilyApprovals)
      .values({
        familyId: f.familyId,
        generatorVersion: f.generatorVersion,
        decision: "approved",
        reviewer: "e2e-test-temporary@generated-practice-in-lesson-flow.spec.ts",
        notes: "Temporary, test-only approval — removed in afterAll. Not a real production publication decision.",
      })
      .returning({ id: exerciseFamilyApprovals.id });
    approvalRowIds.push(inserted.id);
  }
});

test.afterAll(async () => {
  for (const id of approvalRowIds) {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, id));
  }
  for (const f of FAMILIES) {
    const after = await getFamilyApprovalStatus(f.familyId, f.generatorVersion);
    if (after !== "unreviewed") {
      throw new Error(`cleanup failed: ${f.familyId}@${f.generatorVersion} is "${after}" after teardown, expected "unreviewed"`);
    }
  }
});

async function exploreUrl(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/explore`;
}

test.describe("approved dynamic families appear and work inside the real lesson flow (/explore)", () => {
  test("triangle_task family: step appears, renders, and grades a correct answer", async ({ page }) => {
    await signUpTestUser(page, "flow-tri-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-17-07"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await expect(lastStep).toBeVisible();
    await lastStep.click();

    await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();
    // Platform-wide quality directive, section 5: an ordinary student must
    // never see the raw internal family ID — confirmed absent here, not
    // just unchecked (it used to render unconditionally; now gated behind
    // the reviewer-only `preview` prop, which is undefined on this real
    // /explore student flow).
    await expect(page.getByText(/dynamisk genereret/i)).toHaveCount(0);
    await expect(page.locator('[role="img"][aria-label*="retvinklet trekant" i]')).toBeVisible();

    // Work the exercise to completion using whichever answers are correct —
    // identify role buttons vary by instance, so just drive the full 3-stage
    // flow generically rather than re-deriving the expected answer (that
    // full cross-check already lives in generated-triangle.spec.ts).
    const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
    const unknownLetterMatch = prompt.match(/Find siden ([ac])/);
    if (!unknownLetterMatch) throw new Error(`could not parse unknown side from: ${prompt}`);
    const roleAnswer = unknownLetterMatch[1] === "a" ? "den modstående katete" : "hypotenusen";
    await page.getByRole("button", { name: roleAnswer, exact: true }).click();
    await expect(page.getByText(new RegExp(`Side ${unknownLetterMatch[1]} er`))).toBeVisible();
    await page.getByRole("button", { name: "sinus", exact: true }).click();
    await expect(page.getByText("Du bruger sinus.")).toBeVisible();

    const angleMatch = prompt.match(/Vinkel A = (\d+)°/);
    const sideMatch = prompt.match(/Siden ([ac]) = (\d+) cm/);
    if (!angleMatch || !sideMatch) throw new Error(`could not parse prompt: ${prompt}`);
    const theta = (Number(angleMatch[1]) * Math.PI) / 180;
    const known = Number(sideMatch[2]);
    const answer = sideMatch[1] === "c" ? known * Math.sin(theta) : known / Math.sin(theta);
    const unknownLetter = unknownLetterMatch[1];
    const expectedRounded = Math.round(answer * 10) / 10;
    await page.getByPlaceholder(`${unknownLetter} = ?`).fill(String(expectedRounded));
    await page.getByRole("button", { name: "Tjek", exact: true }).click();
    // Danish decimal comma, not JS's own dot — explainTriangleTask renders
    // "4,5 cm.", confirmed fixed (and caught by the autonomous QA
    // pipeline's AI educational review) earlier this session.
    await expect(page.getByText(`= ${String(expectedRounded).replace(".", ",")} cm.`)).toBeVisible({ timeout: 10000 });

    // UNIFIED LEARNING EXPERIENCE directive §5/§6: grading feeds back into
    // LessonStepPath's own step-done tracking via the onGraded prop, but
    // one correct answer must NOT complete the whole guided-practice
    // activity — only reaching the round's own target does. The
    // continuation banner proves this answer really was graded and
    // recorded; navigating away and back confirms the step itself stays
    // "not done" yet.
    await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
    await stepButtons.first().click();
    await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
  });

  test("linear-equation family: step appears, renders, and grades a correct answer", async ({ page }) => {
    await signUpTestUser(page, "flow-eq-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-05-06"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await expect(lastStep).toBeVisible();
    await lastStep.click();

    await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();
    const promptText = (await page.locator("main p.font-medium").first().textContent()) ?? "";
    const m = promptText.match(/Løs ligningen:\s*(-?\d+)x\s*([+−])\s*(\d+)\s*=\s*(-?\d+)/);
    if (!m) throw new Error(`could not parse generated prompt: ${promptText}`);
    const a = Number(m[1]);
    const b = m[2] === "+" ? Number(m[3]) : -Number(m[3]);
    const c = Number(m[4]);
    const solutionX = (c - b) / a;

    await page
      .locator("math-field")
      .evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), `x=${solutionX}`);
    await page.getByRole("button", { name: "Tjek trin", exact: true }).click();
    await expect(page.getByText(`Løsningen er x = ${solutionX}`)).toBeVisible();

    // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer
    // must NOT complete the whole guided-practice activity — only
    // reaching the round's own target does.
    await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
    await stepButtons.first().click();
    await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
  });
});
