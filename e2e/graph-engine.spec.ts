import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for the shared JSXGraph-based graph engine
 * (directive G item 2) — proves all three modes actually work, not just
 * that the pure math underneath them is correct:
 *
 * - Teaching mode: `graph-equation-explore.line-intersection.v1`, the
 *   first teaching activity to use the engine, genuinely updates its
 *   displayed case (unique/none/infinite) as the student steps a2/b2.
 * - Assessment mode: `linear-equation.graphical-solve.v1` renders a real
 *   board with both lines, grades correctly, detects the specific
 *   y-instead-of-x misconception, and persists its instance across a
 *   refresh.
 * - Remediation mode: the graphical illustration (both coordinates
 *   labeled) actually renders once escalation triggers.
 */
const FAMILY_ID = "linear-equation.graphical-solve.v1";
const GENERATOR_VERSION = "linear-equation-graphical-v1";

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
      reviewer: "e2e-test-temporary@graph-engine.spec.ts",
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

async function lessonUrl(catalogueCode: string, subpath: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/${subpath}`;
}

function parseGraphicalPrompt(promptText: string): { a1: number; b1: number; a2: number; b2: number } {
  const m = promptText.match(/^Løs ligningen grafisk: (-?\d+)x(?: ([+−]) (\d+))? = (-?\d+)x(?: ([+−]) (\d+))?\./);
  if (!m) throw new Error(`could not parse generated prompt: ${promptText}`);
  const a1 = Number(m[1]);
  const b1 = m[2] === undefined ? 0 : m[2] === "+" ? Number(m[3]) : -Number(m[3]);
  const a2 = Number(m[4]);
  const b2 = m[5] === undefined ? 0 : m[5] === "+" ? Number(m[6]) : -Number(m[6]);
  return { a1, b1, a2, b2 };
}

test.describe("shared graph engine — real-browser checks", () => {
  test("graph-equation-explore.line-intersection.v1: teaching mode genuinely updates the displayed case as the student steps a2/b2", async ({ page }) => {
    await signUpTestUser(page, "graph-explore-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-05-11", "explore"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const stepCount = await stepButtons.count();
    let found = false;
    for (let i = 0; i < stepCount; i++) {
      await stepButtons.nth(i).click();
      if (await page.getByText(/Prøv selv: ændre linje g/).isVisible().catch(() => false)) {
        found = true;
        break;
      }
    }
    if (!found) throw new Error("teaching_explore step for HF-MAT-C-05-11 not found");

    // Initial state (a1=1,b1=2,a2=-1,b2=5): distinct slopes -> unique intersection.
    await expect(page.getByText("Ét skæringspunkt")).toBeVisible();
    // The board itself actually rendered (JSXGraph draws an inner SVG).
    await expect(page.locator('div[role="img"] svg')).toBeVisible();

    // Make a2 = a1 (1) while b2 (5) stays different from b1 (2) -> parallel, no solution.
    for (let i = 0; i < 2; i++) {
      await page.getByRole("button", { name: /forøg hældning for g/i }).click();
    }
    await expect(page.getByText("Parallelle linjer — ingen løsning")).toBeVisible();

    // Now also match b2 to b1 -> identical line, infinitely many solutions.
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: /formindsk konstant for g/i }).click();
    }
    await expect(page.getByText("Samme linje — uendeligt mange løsninger")).toBeVisible();
  });

  test("linear-equation.graphical-solve.v1: renders both lines, grades correctly, detects the y-instead-of-x misconception, and persists across a refresh", async ({
    page,
  }) => {
    await signUpTestUser(page, "graph-solve-e2e");
    const url = await lessonUrl("HF-MAT-C-05-11", "practice-dynamic");
    await page.goto(url);

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const promptText = (await promptLocator.textContent()) ?? "";
    const { a1, b1, a2, b2 } = parseGraphicalPrompt(promptText);

    // Independent cross-check: solve a1*x+b1 = a2*x+b2 ourselves.
    const solutionX = (b2 - b1) / (a1 - a2);
    const solutionY = a1 * solutionX + b1;
    expect(Number.isInteger(solutionX)).toBe(true);

    // The assessment board rendered — two function graphs on a real board.
    await expect(page.locator('div[role="img"] svg')).toBeVisible({ timeout: 10000 });

    if (solutionX !== solutionY) {
      // Two wrong attempts with the y-value -> specific misconception + escalation.
      for (let attempt = 0; attempt < 2; attempt++) {
        await page.getByPlaceholder("Dit svar").fill(String(solutionY));
        await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
      }
      await expect(page.getByText(/skæringspunktets y-værdi/)).toBeVisible();
      // The remediation illustration (a SECOND board, both coordinates labeled) rendered.
      await expect(page.getByText(/Skæringspunktet har to koordinater/)).toBeVisible();
      await expect(page.locator('div[role="img"] svg')).toHaveCount(2);
    }

    // Mid-exercise refresh: the SAME instance (same prompt) must still be there.
    await page.reload();
    await expect(promptLocator).toHaveText(promptText);

    // Now solve it correctly.
    await page.getByPlaceholder("Dit svar").fill(String(solutionX));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(`x = ${solutionX}`, { exact: false })).toBeVisible();
  });
});
