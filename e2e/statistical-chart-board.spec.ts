import { test, expect } from "@playwright/test";
import { eq, desc } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

// Production approval rows don't exist on the isolated test branch (same
// precedent as e2e/chapter9-functions.spec.ts) — insert a temporary
// "approved" row for each already-production-approved family exercised
// below so the widget renders for real, then remove it in afterAll.
const FAMILIES = [
  { familyId: "statistics-boxplot.read-and-interpret.v1", generatorVersion: "statistics-boxplot-read-and-interpret-v1" },
  { familyId: "grouped-stats.histogram-read.v1", generatorVersion: "grouped-stats-histogram-read-v1" },
  { familyId: "statistics-boxplot.construct.v1", generatorVersion: "statistics-boxplot-construct-v1" },
  { familyId: "grouped-stats.sumkurve-construct.v1", generatorVersion: "grouped-stats-sumkurve-construct-v1" },
  { familyId: "statistics-bar-chart.read.v1", generatorVersion: "statistics-bar-chart-read-v1" },
  { familyId: "statistics-chart-type.classify.v1", generatorVersion: "statistics-chart-type-classify-v1" },
  { familyId: "statistics-claim-evaluate.v1", generatorVersion: "statistics-claim-evaluate-v1" },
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

    // Phase 2 §1: the chart is now the ONLY source of the five summary
    // values — the prompt must not spell them out as text any more.
    const promptText = (await promptLocator.textContent()) ?? "";
    expect(promptText).not.toMatch(/min\s*=/i);
  });

  test("HF-MAT-C-20-08 renders a real histogram chart with its interval-boundary numbers visible", async ({ page }) => {
    const lessonCode = "HF-MAT-C-20-08";
    await signUpTestUser(page, "stat-chart-hist-e2e");
    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
    if (!lesson) throw new Error(`${lessonCode} not found`);
    await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });

    const board = page.locator('div[role="img"]').first();
    await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

    // Read the real generated instance's own boundaries back from the
    // database — the prompt no longer reliably contains them (Phase 2 §1
    // trimmed the "hoejeste-interval" template's own number-free wording),
    // so this is the only stable ground truth for what the chart should
    // show, regardless of which of the family's two templates was drawn.
    const [instance] = await db
      .select()
      .from(exerciseInstances)
      .where(eq(exerciseInstances.lessonId, lesson.id))
      .orderBy(desc(exerciseInstances.createdAt))
      .limit(1);
    const boundaries = (instance?.params as { boundaries: number[] } | undefined)?.boundaries;
    if (!boundaries || boundaries.length === 0) throw new Error(`no generated instance/boundaries found for ${lessonCode}`);

    // Boundary numbers are given data (the chart's own axis ticks, not
    // the derived answer) — confirms the boundary-tick points' own labels
    // actually render (not hidden along with a `visible: false` point,
    // which JSXGraph would also hide the label for if it rendered labels
    // through the SVG <text> layer — it renders them through its HTML
    // overlay layer instead, which `textContent()` still captures).
    // `board.textContent()` concatenates every sibling text node with no
    // separator (confirmed empirically — e.g. 5 adjacent axis-tick labels
    // render as one glued string like "5101520250"), so neither substring
    // nor whole-number-token matching against it is reliable. Query each
    // boundary's own label element directly instead — same pattern as the
    // boxplot landmarks above.
    for (const boundary of boundaries) {
      await expect(board.getByText(String(boundary), { exact: true }).first()).toBeVisible();
    }
  });

  test("HF-MAT-C-19-18 lets a student keyboard-nudge the 5 boxplot landmarks into place and grades the construction", async ({ page }) => {
    const lessonCode = "HF-MAT-C-19-18";
    await signUpTestUser(page, "stat-chart-boxconstruct-e2e");
    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
    if (!lesson) throw new Error(`${lessonCode} not found`);
    await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

    const board = page.locator('div[role="img"]').first();
    await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

    const [instance] = await db
      .select()
      .from(exerciseInstances)
      .where(eq(exerciseInstances.lessonId, lesson.id))
      .orderBy(desc(exerciseInstances.createdAt))
      .limit(1);
    const params = instance?.params as { min: number; q1: number; median: number; q3: number; max: number } | undefined;
    if (!params) throw new Error(`no generated instance/params found for ${lessonCode}`);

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
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  });

  test("HF-MAT-C-20-10 lets a student keyboard-nudge the sumkurve's breakpoints into place and grades the construction", async ({ page }) => {
    const lessonCode = "HF-MAT-C-20-10";
    await signUpTestUser(page, "stat-chart-sumconstruct-e2e");
    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
    if (!lesson) throw new Error(`${lessonCode} not found`);
    await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

    const board = page.locator('div[role="img"]').first();
    await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

    const [instance] = await db
      .select()
      .from(exerciseInstances)
      .where(eq(exerciseInstances.lessonId, lesson.id))
      .orderBy(desc(exerciseInstances.createdAt))
      .limit(1);
    const params = instance?.params as { boundaries: number[]; frequenciesPercent: number[] } | undefined;
    if (!params) throw new Error(`no generated instance/params found for ${lessonCode}`);

    let running = 0;
    const cumulative = [0, ...params.frequenciesPercent.map((f) => (running += f))];

    const rightButton = page.getByRole("button", { name: "Flyt punkt til højre" });
    const upButton = page.getByRole("button", { name: "Flyt punkt op" });
    const nextPointButton = page.getByRole("button", { name: "Næste punkt" });
    for (let i = 0; i < params.boundaries.length; i++) {
      // Every point starts at (boundaries[0], 0) — move right from there
      // to the point's own target boundary, and up to its cumulative %.
      for (let s = 0; s < params.boundaries[i] - params.boundaries[0]; s++) await rightButton.click();
      for (let s = 0; s < cumulative[i]; s++) await upButton.click();
      if (i < params.boundaries.length - 1) await nextPointButton.click();
    }
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  });

  test("HF-MAT-C-19-06 renders a real discrete bar chart with category tick labels and grades a correct typed answer", async ({ page }) => {
    const lessonCode = "HF-MAT-C-19-06";
    await signUpTestUser(page, "stat-chart-bar-e2e");
    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
    if (!lesson) throw new Error(`${lessonCode} not found`);
    await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });

    const board = page.locator('div[role="img"]').first();
    await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

    const [instance] = await db
      .select()
      .from(exerciseInstances)
      .where(eq(exerciseInstances.lessonId, lesson.id))
      .orderBy(desc(exerciseInstances.createdAt))
      .limit(1);
    const params = instance?.params as { categories: number[] } | undefined;
    if (!params) throw new Error(`no generated instance/params found for ${lessonCode}`);

    // Category ticks (0,1,2,3) are given data, not the derived answer —
    // confirms the bar chart's own axis actually rendered real labels.
    for (const category of params.categories) {
      await expect(board.getByText(String(category), { exact: true }).first()).toBeVisible();
    }

    const answerKey = instance?.answerKey as { expected: number } | undefined;
    if (!answerKey) throw new Error(`no generated instance/answerKey found for ${lessonCode}`);
    await page.getByPlaceholder("Dit svar").fill(String(answerKey.expected));
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  });

  test("HF-MAT-C-20-09 renders a real bar or histogram chart and grades the correct chart-type classification", async ({ page }) => {
    const lessonCode = "HF-MAT-C-20-09";
    await signUpTestUser(page, "stat-chart-classify-e2e");
    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
    if (!lesson) throw new Error(`${lessonCode} not found`);
    await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });

    const board = page.locator('div[role="img"]').first();
    await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

    const [instance] = await db
      .select()
      .from(exerciseInstances)
      .where(eq(exerciseInstances.lessonId, lesson.id))
      .orderBy(desc(exerciseInstances.createdAt))
      .limit(1);
    const params = instance?.params as { chartKind: "bar" | "histogram" } | undefined;
    if (!params) throw new Error(`no generated instance/params found for ${lessonCode}`);

    const answer = params.chartKind === "bar" ? "søjlediagram" : "histogram";
    await page.getByPlaceholder("Dit svar").fill(answer);
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  });

  test("HF-MAT-C-20-16 renders both a histogram and a sumkurve for the same dataset and grades the correct sandt/falsk claim", async ({ page }) => {
    const lessonCode = "HF-MAT-C-20-16";
    await signUpTestUser(page, "stat-chart-claim-e2e");
    const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
    if (!lesson) throw new Error(`${lessonCode} not found`);
    await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });

    const boards = page.locator('div[role="img"]');
    await expect(boards).toHaveCount(2);
    await expect(boards.nth(0).locator("svg")).toBeVisible({ timeout: 10000 });
    await expect(boards.nth(1).locator("svg")).toBeVisible({ timeout: 10000 });

    const [instance] = await db
      .select()
      .from(exerciseInstances)
      .where(eq(exerciseInstances.lessonId, lesson.id))
      .orderBy(desc(exerciseInstances.createdAt))
      .limit(1);
    const answerKey = instance?.answerKey as { accepted: string[] } | undefined;
    if (!answerKey) throw new Error(`no generated instance/answerKey found for ${lessonCode}`);

    await page.getByPlaceholder("Dit svar").fill(answerKey.accepted[0]);
    await page.getByRole("button", { name: "Tjek svar" }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  });

  test("HF-MAT-C-19-18 and HF-MAT-C-20-10 construction widgets stay usable at phone width with no horizontal overflow", async ({ page }) => {
    await signUpTestUser(page, "stat-chart-construct-mobile-e2e");
    await page.setViewportSize({ width: 375, height: 667 });

    for (const lessonCode of ["HF-MAT-C-19-18", "HF-MAT-C-20-10"]) {
      const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
      if (!lesson) throw new Error(`${lessonCode} not found`);
      await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

      const board = page.locator('div[role="img"]').first();
      await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });
      await expect(page.getByRole("button", { name: "Tjek svar" })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)).toBe(false);
    }
  });
});
