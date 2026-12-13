import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

// Production approval rows don't exist on the isolated test branch (same
// precedent as e2e/chapter9-functions.spec.ts) — insert a temporary
// "approved" row for each already-production-approved family exercised
// below so the widget renders for real, then remove it in afterAll.
const FAMILIES = [
  { familyId: "statistics-boxplot.read-and-interpret.v1", generatorVersion: "statistics-boxplot-read-and-interpret-v1" },
  { familyId: "grouped-stats.histogram-read.v1", generatorVersion: "grouped-stats-histogram-read-v1" },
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
        reviewer: "e2e-test-temporary@statistical-chart-board.spec.ts",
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

test.describe("StatisticalChartBoard — real-browser checks", () => {
  test("HF-MAT-C-19-19 renders a real boxplot chart, labeling each landmark by name only, never by value", async ({ page }) => {
    await signUpTestUser(page, "stat-chart-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-19-19", "practice-dynamic"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });

    // Board actually rendered.
    const board = page.locator('div[role="img"]').first();
    await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

    // Each landmark renders as its bare symbolic name — "Median", not
    // "Median: 8" or "Median (8)" — so the value still has to be read off
    // the axis, the chart never prints it directly next to the landmark.
    for (const label of ["Min", "Q1", "Median", "Q3", "Max"]) {
      await expect(board.getByText(label, { exact: true })).toHaveCount(1);
    }
  });

  test("HF-MAT-C-20-08 renders a real histogram chart with its interval-boundary numbers visible", async ({ page }) => {
    await signUpTestUser(page, "stat-chart-hist-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-20-08", "practice-dynamic"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });

    const board = page.locator('div[role="img"]').first();
    await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

    // The boundary numbers are given data (stated in the prompt already),
    // safe and intended to label on the chart — confirms the boundary-tick
    // points' own labels actually render (not hidden along with a
    // `visible: false` point, which JSXGraph would also hide the label for).
    const boardText = (await board.textContent()) ?? "";
    const prompt = (await promptLocator.textContent()) ?? "";
    const firstBoundary = prompt.match(/-?\d+(?:,\d+)?/)?.[0];
    if (!firstBoundary) throw new Error(`could not find a number in prompt: ${prompt}`);
    expect(boardText).toContain(firstBoundary);
  });
});
