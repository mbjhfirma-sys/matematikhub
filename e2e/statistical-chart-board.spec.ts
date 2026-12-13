import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

// Production approval rows don't exist on the isolated test branch (same
// precedent as e2e/chapter9-functions.spec.ts) — insert a temporary
// "approved" row for this already-production-approved family so the
// widget renders for real, then remove it in afterAll.
const FAMILY_ID = "statistics-boxplot.read-and-interpret.v1";
const GENERATOR_VERSION = "statistics-boxplot-read-and-interpret-v1";
let approvalRowId: string | undefined;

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
      reviewer: "e2e-test-temporary@statistical-chart-board.spec.ts",
      notes: "Temporary, test-only approval — removed in afterAll. Not a real production publication decision.",
    })
    .returning({ id: exerciseFamilyApprovals.id });
  approvalRowId = inserted.id;
});

test.afterAll(async () => {
  if (approvalRowId) await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approvalRowId));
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
});
