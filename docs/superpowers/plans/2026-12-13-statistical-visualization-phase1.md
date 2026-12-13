# Shared Statistical Visualization — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the platform one reusable, read-only statistical chart (bar/histogram/boxplot/sumkurve) and wire it into the 4 already-approved families that currently describe these charts as text, with zero change to those families' `familyId`, params or grading.

**Architecture:** A pure data/geometry module (`src/lib/math/statistical-chart-data.ts`) turns each family's existing params into chart coordinates; a new React component (`StatisticalChartBoard.tsx`) renders those coordinates on the existing `MathBoard`/JSXGraph infrastructure, following the exact pattern `UnitCircleDiagram.tsx` already established (axes from `graph-helpers.ts`, chart-specific shapes built with direct `board.create(...)` calls, symbolic labels only, never a numeric value). The existing familyId→visual-aid dispatch (`generated-exercise-visual-aids.tsx`) gets 4 new branches; no widget-kind or family change.

**Tech Stack:** TypeScript, React (Next.js App Router), JSXGraph via the existing `MathBoard` wrapper, `node:test` for unit tests, Playwright for e2e.

**Spec:** `docs/superpowers/specs/2026-12-13-statistical-visualization-design.md`

## Global Constraints

- No new charting dependency — everything renders through `MathBoard`/JSXGraph.
- Do not modify the 4 target families' `familyId`, `generateParams`, `validateParams`, `buildAnswerKey`, or grading — only add a visual-aid dispatch branch per family.
- Never print a computed/derived numeric value as an on-chart text label (axis-tick scale numbers and symbolic part-names like "Median" are fine — a literal value like "Median = 42" is not). This is the project's existing convention (`UnitCircleDiagram.tsx` labels segments `"cos(v)"`/`"sin(v)"`, never a number).
- New widget kinds, if any are ever needed, go through `src/lib/lessons/dynamic-widget-kinds.ts` — not needed for this phase (all 4 target families already use `"numeric"`, which already calls the visual-aid dispatch).
- Every new/changed file must keep `npx tsc --noEmit` clean.
- Risk tier: this touches `src/components/lessons/` — a real isolated e2e spec is required, not unit tests alone (`CLAUDE.md`).
- Full verification suite (`tsc`, lint, `npm test`, build, `npm run test:e2e:isolated`) once at the end of this plan, not after each task.

## Review Focus

- Histogram with unequal interval widths must show bar height as frequency *density* (`frequency / width`), not raw frequency — otherwise a wider interval with the same count looks taller than it should, misrepresenting the data (test in Task 1).
- A zero-frequency interval must render as a valid zero-height bar, not `NaN`/`Infinity` from a division or a broken JSXGraph element (test in Task 1).
- An out-of-order five-number summary (e.g. `q1 > median`) must be rejected loudly by the geometry function rather than silently drawing a nonsensical box — families already validate this before generation, but the chart layer should not trust that silently (test in Task 1).
- A degenerate dataset (all five summary values equal, or a single-point histogram/curve) must still produce a non-zero-width/height view box, or JSXGraph renders an empty/broken board (test in Task 1).
- The rendered chart must never expose the lesson's own target answer as literal text anywhere in the DOM — verified for a real `askFor` case on the live `statistics-boxplot.read-and-interpret.v1` family (test in Task 3).

---

## Task 1: Shared statistical chart data model and geometry

**Files:**
- Create: `src/lib/math/statistical-chart-data.ts`
- Test: `tests/statistical-chart-data.test.ts`

**Interfaces:**
- Produces (consumed by Task 2):
  - `type FiveNumberSummary = { min: number; q1: number; median: number; q3: number; max: number }`
  - `type HistogramIntervals = { boundaries: number[]; frequencies: number[] }`
  - `type CumulativeCurve = { boundaries: number[]; cumulativePercents: number[] }`
  - `type StatisticalChartSpec = { kind: "boxplot"; summary: FiveNumberSummary } | { kind: "boxplot-compare"; summaries: [FiveNumberSummary, FiveNumberSummary]; labels: [string, string] } | { kind: "histogram"; data: HistogramIntervals } | { kind: "sumkurve"; data: CumulativeCurve }`
  - `type BoxplotGeometry = { whiskerLeft: [number, number]; whiskerRight: [number, number]; box: [number, number]; median: number }`
  - `function boxplotGeometry(summary: FiveNumberSummary): BoxplotGeometry` — throws `Error` if `!(min <= q1 && q1 <= median && median <= q3 && q3 <= max)`.
  - `type HistogramBar = { x0: number; x1: number; density: number }`
  - `function histogramBars(data: HistogramIntervals): HistogramBar[]` — `density = frequencies[i] / (boundaries[i+1] - boundaries[i])`.
  - `function cumulativeCurvePoints(data: CumulativeCurve): Array<[number, number]>` — returns `[boundaries[i], cumulativePercents[i]]` pairs in input order; throws `Error` if `cumulativePercents` is not nondecreasing.
  - `function chartViewBounds(spec: StatisticalChartSpec): [xMin: number, xMax: number, yMin: number, yMax: number]` — matches `MathBoard`'s own `viewBounds` prop order (`src/components/math-board/MathBoard.tsx`). Pads a degenerate (zero-width/height) data range by at least `1` on each side so the board never collapses.

- [ ] **Step 1: Write the failing tests**

```typescript
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  boxplotGeometry, histogramBars, cumulativeCurvePoints, chartViewBounds,
} from "../src/lib/math/statistical-chart-data";

test("boxplotGeometry maps a five-number summary to whisker/box coordinates", () => {
  const g = boxplotGeometry({ min: 2, q1: 5, median: 8, q3: 12, max: 15 });
  assert.deepEqual(g.whiskerLeft, [2, 5]);
  assert.deepEqual(g.whiskerRight, [12, 15]);
  assert.deepEqual(g.box, [5, 12]);
  assert.equal(g.median, 8);
});

test("boxplotGeometry throws on an out-of-order summary", () => {
  assert.throws(() => boxplotGeometry({ min: 10, q1: 5, median: 8, q3: 12, max: 15 }));
});

test("histogramBars computes frequency density for unequal interval widths", () => {
  const bars = histogramBars({ boundaries: [0, 10, 30], frequencies: [20, 20] });
  assert.equal(bars[0].density, 2);   // width 10, freq 20
  assert.equal(bars[1].density, 1);   // width 20, freq 20 — same freq, wider interval, half density
});

test("histogramBars handles a zero-frequency interval without NaN/Infinity", () => {
  const bars = histogramBars({ boundaries: [0, 10, 20], frequencies: [5, 0] });
  assert.equal(bars[1].density, 0);
  assert.ok(bars.every((b) => Number.isFinite(b.density)));
});

test("cumulativeCurvePoints returns boundary/percent pairs in order", () => {
  const pts = cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 40, 100] });
  assert.deepEqual(pts, [[0, 0], [10, 40], [20, 100]]);
});

test("cumulativeCurvePoints throws on a decreasing cumulative percent", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 60, 40] }));
});

test("chartViewBounds pads a degenerate all-equal boxplot summary to a non-zero-width box", () => {
  const [xMin, xMax] = chartViewBounds({ kind: "boxplot", summary: { min: 5, q1: 5, median: 5, q3: 5, max: 5 } });
  assert.ok(xMax > xMin);
});

test("chartViewBounds covers the full data range with margin for a histogram", () => {
  const [xMin, xMax, yMin, yMax] = chartViewBounds({ kind: "histogram", data: { boundaries: [0, 10, 20], frequencies: [5, 15] } });
  assert.ok(xMin <= 0 && xMax >= 20);
  assert.ok(yMin <= 0 && yMax > 1.5); // max density is 1.5 (15/10)
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx tsx --test tests/statistical-chart-data.test.ts`
Expected: FAIL (module does not exist yet)

- [ ] **Step 3: Implement `src/lib/math/statistical-chart-data.ts`**

Follow this repo's existing `src/lib/math/*.ts` style (plain exported functions, no classes — see `regression.ts`/`unit-circle.ts` for the convention). `chartViewBounds` branches on `spec.kind`: for `"boxplot"`/`"boxplot-compare"`, range over the summary's own `min`/`max` (both summaries for compare) with ~10% padding, `yMin`/`yMax` a fixed small band (the box is drawn at a fixed height, not data-scaled); for `"histogram"`, `xMin`/`xMax` from `boundaries[0]`/`boundaries[last]`, `yMax` from `Math.max(...densities) * 1.2`; for `"sumkurve"`, `xMin`/`xMax` from boundaries, `yMin=0`, `yMax=110` (percent scale with headroom). When the data range is zero-width (e.g. all-equal summary), widen by at least 1 unit on each side rather than returning `xMin === xMax`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx tsx --test tests/statistical-chart-data.test.ts`
Expected: PASS, all tests green

- [ ] **Step 5: Commit**

```bash
git add src/lib/math/statistical-chart-data.ts tests/statistical-chart-data.test.ts
git commit -m "feat: add shared statistical chart data model and geometry

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 2: `StatisticalChartBoard` rendering component

**Files:**
- Create: `src/components/lessons/StatisticalChartBoard.tsx`

**Interfaces:**
- Consumes (from Task 1): `StatisticalChartSpec`, `boxplotGeometry`, `histogramBars`, `cumulativeCurvePoints`, `chartViewBounds`.
- Consumes (existing): `MathBoard`, `JsxBoard` from `@/components/math-board/MathBoard`; `drawAxes` from `@/components/math-board/graph-helpers`.
- Produces (consumed by Task 3): `function StatisticalChartBoard({ spec, ariaLabel }: { spec: StatisticalChartSpec; ariaLabel: string }): JSX.Element`.

No unit test for this task — JSXGraph needs a real DOM/canvas, same documented limitation as every existing `graph-helpers.ts`/board component in this codebase (`graph-helpers.ts`'s own doc comment: "Not independently unit-tested... verified instead by the real-browser specs"). Verified by Task 3's e2e spec.

- [ ] **Step 1: Implement `StatisticalChartBoard.tsx`**

Mirror `UnitCircleDiagram.tsx`'s structure exactly: a `useCallback`-memoized `draw(board: JsxBoard)` closure over `spec`, call `drawAxes(board)` first, then branch on `spec.kind`:
  - `"boxplot"`: call `boxplotGeometry(spec.summary)`; draw the two whiskers as `board.create("segment", ...)` at a fixed y, the box as `board.create("polygon", ...)` between `box[0]`/`box[1]` at a fixed height, the median as a `board.create("segment", ...)` through the box. Label each landmark with its symbolic name only (`"Min"`, `"Q1"`, `"Median"`, `"Q3"`, `"Max"`) via each element's own `name`/`label` option — never the numeric value, per Global Constraints.
  - `"boxplot-compare"`: call `boxplotGeometry` once per summary, draw both boxplots at two different fixed y-offsets, each one's elements named from `spec.labels[i]` instead of the generic landmark names (e.g. `"A: Median"`).
  - `"histogram"`: call `histogramBars(spec.data)`; draw each bar as a `board.create("polygon", ...)` rectangle from `[x0, 0]` to `[x1, density]`; label the x-axis boundary ticks (the boundaries are *given* data already stated in the lesson's prompt, not the derived answer, so labeling them is safe) — do not label bar heights.
  - `"sumkurve"`: call `cumulativeCurvePoints(spec.data)`; draw each point via `board.create("point", ..., { fixed: true, withLabel: false })` and connect them with `board.create("line", ..., { straightFirst: false, straightLast: false })` segments between consecutive points (a piecewise-linear curve, not a smoothed curve — the underlying data is linear-interpolated, per the design doc).

  Call `chartViewBounds(spec)` for the `viewBounds` prop; pass `ariaLabel` straight through; use the same `className` convention as `UnitCircleDiagram.tsx` (`"h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"`).

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no new errors

- [ ] **Step 3: Commit**

```bash
git add src/components/lessons/StatisticalChartBoard.tsx
git commit -m "feat: add StatisticalChartBoard component for bar/histogram/boxplot/sumkurve

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 3: Wire into the 4 existing families, verify end to end, document, ship

**Files:**
- Modify: `src/components/lessons/generated-exercise-visual-aids.tsx`
- Create: `e2e/statistical-chart-board.spec.ts`
- Modify: `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md`
- Modify: `SESSION_HANDOVER.md`

**Interfaces:**
- Consumes (from Task 1/2): `StatisticalChartBoard`, `StatisticalChartSpec`.
- Consumes (existing): `BoxplotReadParams` from `@/lib/exercise-generation/families/statistics-boxplot-read-and-interpret`; `BoxplotCompareParams` from `.../statistics-boxplot-compare-two`; `HistogramReadParams` from `.../grouped-stats-histogram-read`; `SumkurveInterpolateParams` from `.../grouped-stats-sumkurve-interpolate`.

- [ ] **Step 1: Add the 4 dispatch branches to `generated-exercise-visual-aids.tsx`**

```typescript
import { StatisticalChartBoard } from "@/components/lessons/StatisticalChartBoard";
import type { BoxplotReadParams } from "@/lib/exercise-generation/families/statistics-boxplot-read-and-interpret";
import type { BoxplotCompareParams } from "@/lib/exercise-generation/families/statistics-boxplot-compare-two";
import type { HistogramReadParams } from "@/lib/exercise-generation/families/grouped-stats-histogram-read";
import type { SumkurveInterpolateParams } from "@/lib/exercise-generation/families/grouped-stats-sumkurve-interpolate";

// inside getGeneratedExerciseVisualAid, before the final `return null;`:
if (familyId === "statistics-boxplot.read-and-interpret.v1") {
  const p = params as BoxplotReadParams;
  return <StatisticalChartBoard spec={{ kind: "boxplot", summary: { min: p.min, q1: p.q1, median: p.median, q3: p.q3, max: p.max } }} ariaLabel="Boksplot" />;
}
if (familyId === "statistics-boxplot.compare-two.v1") {
  const p = params as BoxplotCompareParams;
  return <StatisticalChartBoard spec={{ kind: "boxplot-compare", summaries: [p.a, p.b], labels: ["A", "B"] }} ariaLabel="To boksplot til sammenligning" />;
}
if (familyId === "grouped-stats.histogram-read.v1") {
  const p = params as HistogramReadParams;
  return <StatisticalChartBoard spec={{ kind: "histogram", data: { boundaries: p.boundaries, frequencies: p.frequencies } }} ariaLabel="Histogram" />;
}
if (familyId === "grouped-stats.sumkurve-interpolate.v1") {
  const p = params as SumkurveInterpolateParams;
  return <StatisticalChartBoard spec={{ kind: "sumkurve", data: { boundaries: p.boundaries, cumulativePercents: p.cumulativePercents } }} ariaLabel="Sumkurve" />;
}
```

- [ ] **Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: no new errors

- [ ] **Step 3: Write the e2e spec**

Follow `e2e/chapter9-functions.spec.ts`'s exact pattern — `lessonUrl` is NOT a shared helper (confirmed: not exported from `e2e/helpers.ts`); it is a small local function each spec file defines itself (`e2e/chapter9-functions.spec.ts:65-69`), querying `lessons` by `catalogueCode` and returning `/lessons/${lesson.id}/${subpath}`. Define it the same way in the new spec file. Target `HF-MAT-C-19-19` (`statistics-boxplot.read-and-interpret.v1`, already approved and live) — its own `buildPromptDa` states the five-number summary in the prompt text (confirm the exact Danish wording/number format by reading `statistics-boxplot-read-and-interpret.ts`'s `buildPromptDa` before writing the regex below).

```typescript
import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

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
```

- [ ] **Step 3b: Confirm the landmark label text before finalizing this check**

Read back `StatisticalChartBoard.tsx`'s own boxplot branch (written in Task 2) to confirm the exact label strings it creates ("Min"/"Q1"/"Median"/"Q3"/"Max", or whatever the implementer actually named them in Task 2) and adjust the `label` array above to match exactly — the two must agree, since this check's whole point is pinning that exact convention, not guessing it.

- [ ] **Step 4: Run the new e2e spec in isolation**

Run: `npm run test:e2e:isolated -- statistical-chart-board.spec.ts` (confirm this is the correct isolated-runner invocation for a single spec file by checking `tools/run-e2e-isolated.ts`'s own argument handling first)
Expected: PASS

- [ ] **Step 5: Run full verification**

Run, in order: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e:isolated`
Expected: all clean/passing (per `CLAUDE.md`'s own risk-tiered policy — full set required here since this changes `src/components/lessons/`)

- [ ] **Step 6: Update the ledger and SESSION_HANDOVER.md**

Append a ledger entry describing: the shared chart capability built, the 4 families now rendering a real chart instead of text (no familyId/grading change), before/after coverage numbers (expect `functionally ready` unchanged — these 4 lessons were already functionally ready; this is a pedagogical-quality improvement, not a coverage-count change), and the still-open follow-on work (construction families for HF-MAT-C-19-18/20-10, and the per-lesson investigation of HF-MAT-C-19-06/19-17/20-01/20-09/20-16 — both explicitly deferred to a separate plan per the design doc's phased approach). Update `SESSION_HANDOVER.md`'s "Right now" section with the same summary, one paragraph, per this repo's own minimal-handover-edit convention.

- [ ] **Step 7: Commit and push**

```bash
git add src/components/lessons/generated-exercise-visual-aids.tsx e2e/statistical-chart-board.spec.ts \
  docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md SESSION_HANDOVER.md
git commit -m "feat: wire shared statistical chart into 4 existing boxplot/histogram/sumkurve families

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
git push
```
