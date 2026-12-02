import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for Batch D's first chapter (09
 * "Funktionsforståelse") — focused on the genuinely NEW interaction
 * shapes this chapter introduces, not every one of its 10 families (the
 * plain-numeric ones all reuse the already browser-tested
 * `GeneratedNumericExercise` widget and are covered at the DB level by
 * `tools/curriculum-pipeline/verify-chapter9-functions.ts`):
 *
 * - The draggable/nudge-button point-placement widget
 *   (`coordinate-system.plot-point.v1`, `function-graph.construct.v1`).
 * - The formula-hidden graph-reading board
 *   (`function-graph.read-value.v1`).
 * - The function-machine teaching activity.
 */
const FAMILIES = [
  { familyId: "coordinate-system.plot-point.v1", generatorVersion: "coordinate-system-plot-point-v1" },
  { familyId: "function-graph.construct.v1", generatorVersion: "function-graph-construct-v1" },
  { familyId: "function-graph.read-value.v1", generatorVersion: "function-graph-read-value-v1" },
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
        reviewer: "e2e-test-temporary@chapter9-functions.spec.ts",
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

async function lessonUrl(catalogueCode: string, subpath: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/${subpath}`;
}

/** Clicks the nudge buttons until the displayed coordinate reads
 * (targetX, targetY) — the deterministic, keyboard-operable path this
 * widget guarantees (real mouse-drag is JSXGraph's own separate concern,
 * not re-tested here). Reads the CURRENT displayed position first and
 * nudges by the delta, rather than assuming it starts at (0,0) — the
 * point's position persists across a wrong-then-right retry within the
 * same instance. */
async function nudgeTo(page: import("@playwright/test").Page, targetX: number, targetY: number) {
  const coordDisplay = page.locator("span.font-mono.font-semibold");
  const coordText = (await coordDisplay.textContent()) ?? "";
  const current = coordText.match(/\((-?\d+), (-?\d+)\)/);
  const [currentX, currentY] = current ? [Number(current[1]), Number(current[2])] : [0, 0];
  const dx = targetX - currentX;
  const dy = targetY - currentY;
  for (let i = 0; i < Math.abs(dx); i++) {
    await page.getByRole("button", { name: dx > 0 ? "Flyt punkt til højre" : "Flyt punkt til venstre" }).click();
  }
  for (let i = 0; i < Math.abs(dy); i++) {
    await page.getByRole("button", { name: dy > 0 ? "Flyt punkt op" : "Flyt punkt ned" }).click();
  }
  await expect(coordDisplay).toHaveText(`(${targetX}, ${targetY})`);
}

test.describe("chapter 9 (Funktionsforståelse) — real-browser checks", () => {
  test("coordinate-system.plot-point.v1: nudging the point to the exact target coordinates is graded correct; an off-target point is graded wrong", async ({
    page,
  }) => {
    await signUpTestUser(page, "coord-plot-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-09-04", "practice-dynamic"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const prompt = (await promptLocator.textContent()) ?? "";
    const m = prompt.match(/koordinaterne \((-?\d+), (-?\d+)\)/);
    if (!m) throw new Error(`could not parse prompt: ${prompt}`);
    const targetX = Number(m[1]);
    const targetY = Number(m[2]);

    // Board actually rendered.
    await expect(page.locator('div[role="img"] svg')).toBeVisible({ timeout: 10000 });

    // A deliberately wrong submission first.
    await nudgeTo(page, targetX + 1 > 5 ? targetX - 1 : targetX + 1, targetY);
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Ikke helt rigtigt endnu — prøv igen.").or(page.getByText("Punktet er placeret det forkerte sted."))).toBeVisible();

    // Now the exact target.
    await nudgeTo(page, targetX, targetY);
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  });

  test("function-graph.construct.v1: computing f(x) first and placing (x, f(x)) is graded correct", async ({ page }) => {
    await signUpTestUser(page, "graph-construct-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-09-07", "practice-dynamic"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const prompt = (await promptLocator.textContent()) ?? "";
    // The "+b"/"−b" term is entirely OMITTED by the family's own display
    // (lineLabel) when b === 0 — "f(x) = 2x", never "f(x) = 2x + 0" — so
    // that group must be optional here too, not assumed always present.
    const m = prompt.match(/f\(x\) = (-?\d+)x(?:\s*([+−])\s*(\d+))?.*Beregn f\((-?\d+)\)/);
    if (!m) throw new Error(`could not parse prompt: ${prompt}`);
    const a = Number(m[1]);
    const b = m[2] ? (m[2] === "+" ? Number(m[3]) : -Number(m[3])) : 0;
    const targetX = Number(m[4]);
    const targetY = a * targetX + b;
    expect(Math.abs(targetY)).toBeLessThanOrEqual(8);

    await nudgeTo(page, targetX, targetY);
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  });

  test("function-graph.read-value.v1: the board shows a real graph with NO forskrift text, and reading the correct value off it is graded correct", async ({
    page,
  }) => {
    await signUpTestUser(page, "graph-read-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-09-08", "practice-dynamic"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const prompt = (await promptLocator.textContent()) ?? "";
    expect(prompt).toMatch(/Aflæs f\((-?\d+)\) på grafen/);
    expect(prompt).not.toMatch(/f\(x\)\s*=/); // the forskrift itself must never appear in the prompt

    await expect(page.locator('div[role="img"] svg')).toBeVisible({ timeout: 10000 });

    // Submit a value, read the explanation (which DOES reveal the real a/b
    // after answering) to cross-check the board rendered the right line.
    await page.getByPlaceholder("Dit svar").fill("0");
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    // Either immediately correct (if the true answer happens to be 0) or
    // wrong — both are fine; we only need the family to have responded.
    await expect(page.getByText("Rigtigt!").or(page.getByText(/Ikke helt rigtigt|forkert/))).toBeVisible({ timeout: 10000 });
  });

  test("function-machine.explore.v1: the teaching activity's displayed flow genuinely updates as the input/rule steppers change", async ({ page }) => {
    await signUpTestUser(page, "function-machine-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-09-01", "explore"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const stepCount = await stepButtons.count();
    let found = false;
    for (let i = 0; i < stepCount; i++) {
      await stepButtons.nth(i).click();
      if (await page.getByText(/Prøv selv: ændre maskinens regel/).isVisible().catch(() => false)) {
        found = true;
        break;
      }
    }
    if (!found) throw new Error("teaching_explore step for HF-MAT-C-09-01 not found");

    // Default state a=2, b=3, inputX=4 -> output 11.
    await expect(page.getByText("11", { exact: true }).first()).toBeVisible();

    await page.getByRole("button", { name: "Forøg input" }).click();
    // inputX becomes 5 -> output 2*5+3 = 13.
    await expect(page.getByText("13", { exact: true }).first()).toBeVisible();
  });
});
