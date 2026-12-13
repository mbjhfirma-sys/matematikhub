# Statistical Visualization Phase 2A — Chart Is the Source, Not Decoration — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the already-rendered statistical chart the actual source of the data for the 4
existing families (where that's the right call), fix the histogram's bar-height semantics and give
every statistical chart real axis labels, and strengthen the shared chart-data module's input
validation.

**Architecture:** Extend `statistical-chart-data.ts`'s pure data/geometry layer (new
`histogramHeightMode`, a `frequency` field on `HistogramBar`, a required `xLabel` on every
`StatisticalChartSpec` variant, stricter validation) and `StatisticalChartBoard.tsx`'s rendering to
use them; trim 3 of the 4 families' `buildPromptDa` to drop data the chart now makes redundant;
leave `grouped-stats.sumkurve-interpolate.v1`'s exact-coordinate text in place (ruling in the
design doc — its tolerance assumes exact input, which a chart reading cannot honestly reproduce).

**Tech Stack:** TypeScript, `node:test`, JSXGraph via the existing `MathBoard`/`graph-helpers.ts`,
Playwright via `npm run test:e2e:isolated`.

**Spec:** `docs/superpowers/specs/2026-12-13-statistical-visualization-phase2-design.md`

## Global Constraints

- No change to any family's `familyId`, `generatorVersion`, or params shape — only
  `buildPromptDa`/`buildHintsDa` text and axis-label wiring.
- Every answer still grades through the existing `decimal`/`categorical` `AnswerField` machinery —
  no new answer-kind in this plan.
- `grouped-stats.sumkurve-interpolate.v1`'s `buildPromptDa` keeps its exact boundary/cumulative-
  percent coordinates as text (design doc ruling) — do not remove them.
- `npx tsc --noEmit` and the relevant `node:test` file(s) after every task; one
  `npm run test:e2e:isolated` run at the end of this plan (this plan touches
  `src/components/lessons/`).

## Review Focus

- A histogram spec with unequal-width intervals (none exist in production today, but
  `histogramHeightMode`/`histogramBars` must not silently mis-render one if a future family
  creates it) — covered by Task 1's density-mode test.
- A `StatisticalChartSpec` missing or empty `xLabel` (a future family that forgets to supply one)
  — covered by Task 1's validation test asserting a clear error rather than a blank/garbled axis.
- Non-finite (`NaN`/`Infinity`) values anywhere in `boundaries`/`frequencies`/`cumulativePercents`
  — covered by Task 1.
- A `cumulativePercents` value outside `[0, 100]` (malformed upstream data, not just non-
  decreasing) — covered by Task 1.
- The e2e boxplot/histogram specs still finding their expected labels after the prompt trim and
  the axis-label addition — covered by Task 4's e2e update (assert the chart, not the prompt,
  carries the landmark/boundary information).

---

### Task 1: Strengthen `statistical-chart-data.ts` — validation, histogram height mode, axis labels

**Files:**
- Modify: `src/lib/math/statistical-chart-data.ts`
- Test: `tests/statistical-chart-data.test.ts`

**Interfaces:**
- Consumes: nothing new.
- Produces (for Tasks 2-3):
  - `export function histogramHeightMode(data: HistogramIntervals): "frequency" | "density"` —
    `"frequency"` when every interval has the same width (within `1e-9` tolerance), else
    `"density"`.
  - `HistogramBar` gains `frequency: number` (the raw input frequency for that bar, alongside the
    existing `density`).
  - `StatisticalChartSpec`'s 4 variants each gain a required `xLabel: string` field (e.g.
    `{ kind: "boxplot"; summary: FiveNumberSummary; xLabel: string }`).
  - `boxplotGeometry`, `histogramBars`, `cumulativeCurvePoints` all throw `Error` (not just on
    ordering, as today) on: any non-finite (`!Number.isFinite`) input value; for `histogramBars`,
    `frequencies.length !== boundaries.length - 1` or any negative frequency; for
    `cumulativeCurvePoints`, `boundaries.length !== cumulativePercents.length` or any
    `cumulativePercents` value outside `[0, 100]`.

- [ ] **Step 1: Write the failing tests**

```typescript
test("histogramHeightMode returns \"frequency\" for equal-width intervals", () => {
  assert.strictEqual(histogramHeightMode({ boundaries: [0, 10, 20, 30], frequencies: [10, 40, 50] }), "frequency");
});

test("histogramHeightMode returns \"density\" for unequal-width intervals", () => {
  assert.strictEqual(histogramHeightMode({ boundaries: [0, 10, 15, 30], frequencies: [10, 40, 50] }), "density");
});

test("histogramBars rejects a non-finite frequency", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 20], frequencies: [5, NaN] }));
});

test("histogramBars rejects a negative frequency", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 20], frequencies: [5, -3] }));
});

test("histogramBars rejects a frequencies/boundaries length mismatch", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 20], frequencies: [5] }));
});

test("cumulativeCurvePoints rejects a cumulativePercent above 100", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 50, 120] }));
});

test("cumulativeCurvePoints rejects a cumulativePercent below 0", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, -5, 100] }));
});

test("cumulativeCurvePoints rejects a boundaries/cumulativePercents length mismatch", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 100] }));
});

test("boxplotGeometry rejects a non-finite summary value", () => {
  assert.throws(() => boxplotGeometry({ min: 0, q1: 2, median: NaN, q3: 6, max: 8 }));
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx tsx --test tests/statistical-chart-data.test.ts`
Expected: the 9 new tests FAIL (`histogramHeightMode` undefined; the rest pass `assert.throws`
today only by accident where an existing check already covers them — confirm each one's failure
message names a genuinely missing check, not a typo).

- [ ] **Step 3: Implement the validation, `histogramHeightMode`, and the `HistogramBar.frequency`/`xLabel` fields**

Add a small local `assertFinite(values: number[], label: string)` helper used by all three
geometry functions (one implementation, not three copies). `histogramHeightMode` compares
`boundaries[i+1] - boundaries[i]` across all intervals with `Math.abs(width - firstWidth) < 1e-9`.
Add `xLabel: string` to each `StatisticalChartSpec` variant (this is a type-only change here;
every call site that constructs a spec is fixed in Tasks 2-4, not this one — `tsc` after this step
will show every now-incomplete call site, which is the point).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx tsx --test tests/statistical-chart-data.test.ts`
Expected: PASS, all tests (the 9 new ones plus the existing 9 from Phase 1).

- [ ] **Step 5: Commit**

```bash
git add src/lib/math/statistical-chart-data.ts tests/statistical-chart-data.test.ts
git commit -m "feat: strengthen statistical chart data validation, add histogram height mode and axis labels"
```

---

### Task 2: `StatisticalChartBoard.tsx` — real axis labels, correct histogram bar height

**Files:**
- Modify: `src/components/lessons/StatisticalChartBoard.tsx`

**Interfaces:**
- Consumes Task 1's `histogramHeightMode`, `HistogramBar.frequency`, and every spec variant's new
  `xLabel: string`.
- Produces: no new exports: `generated-exercise-visual-aids.tsx` (Task 3) only needs the spec
  shape from Task 1.

- [ ] **Step 1: Pass `xLabel` and a derived `yLabel` to `drawAxes`**

In the `draw` callback, before dispatching on `spec.kind`, compute `yLabel`: for `"histogram"`,
`histogramHeightMode(spec.data) === "frequency" ? "Frekvens (%)" : "Frekvens/bredde"`; for
`"sumkurve"`, `"Kumuleret frekvens (%)"`; for `"boxplot"`/`"boxplot-compare"`, omit (call
`drawAxes(board, { xLabel: spec.xLabel })` with no `yLabel`, keeping `drawAxes`'s own generic
default — the design doc's own ruling that a boxplot's y-axis carries no statistical meaning).
Replace the current bare `drawAxes(board)` call with `drawAxes(board, { xLabel: spec.xLabel, yLabel })`
where `yLabel` applies.

- [ ] **Step 2: Render the histogram bar's height from `histogramHeightMode`, not always `density`**

In the `"histogram"` branch, compute `const mode = histogramHeightMode(spec.data);` once, then for
each `bar` use `const height = mode === "frequency" ? bar.frequency : bar.density;` in place of the
current `bar.density` in the polygon's two upper vertices. `chartViewBounds` (Task 1 already
updated its own internal `maxDensity` computation — verify it now also respects
`histogramHeightMode` so the computed y-bound matches what's actually rendered; if `chartViewBounds`
still only reasons about `density`, fix it here too, since it is this task's own rendering
correctness, not Task 1's data-validation concern).

- [ ] **Step 3: Run tsc**

Run: `npx tsc --noEmit`
Expected: still shows errors only from Task 3/4's not-yet-updated call sites (if any remain) — zero
errors inside `StatisticalChartBoard.tsx` itself.

- [ ] **Step 4: Commit**

```bash
git add src/components/lessons/StatisticalChartBoard.tsx
git commit -m "fix: render histogram bars by frequency when intervals are equal-width, add real axis labels"
```

---

### Task 3: Wire `xLabel` into the 4 families' visual-aid dispatch, trim 3 families' redundant prompt data

**Files:**
- Modify: `src/components/lessons/generated-exercise-visual-aids.tsx`
- Modify: `src/lib/exercise-generation/families/statistics-boxplot-read-and-interpret.ts`
- Modify: `src/lib/exercise-generation/families/statistics-boxplot-compare-two.ts`
- Modify: `src/lib/exercise-generation/families/grouped-stats-histogram-read.ts`
- Modify: `src/lib/exercise-generation/families/grouped-stats-sumkurve-interpolate.ts` (axis label
  only — prompt text is unchanged per the design doc's ruling)
- Test: `tests/chapter19-statistics.test.ts`, `tests/chapter20-grouped-statistics.test.ts` (existing
  files — add the assertions named below; do not remove any existing test)

**Interfaces:**
- Consumes Task 1's `StatisticalChartSpec.xLabel` requirement (every dispatch call below must
  supply one or `tsc` fails).
- Produces: nothing new for later tasks — this is the plan's last code task; Task 4 is
  verification/e2e only.

- [ ] **Step 1: Write the failing prompt-content tests**

```typescript
// tests/chapter19-statistics.test.ts
test("statistics-boxplot.read-and-interpret.v1: buildPromptDa no longer spells out the five summary values as text", () => {
  const params = { min: 2, q1: 4, median: 6, q3: 9, max: 14, askFor: "kvartilbredde" as const };
  const prompt = statisticsBoxplotReadAndInterpretFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("min=2"), `prompt should not spell out the raw summary text any more: ${prompt}`);
});

test("statistics-boxplot.compare-two.v1: buildPromptDa no longer spells out either class's five summary values as text", () => {
  const params = {
    a: { min: 5, q1: 10, median: 15, q3: 20, max: 30 },
    b: { min: 8, q1: 18, median: 20, q3: 22, max: 35 },
    askFor: "median-forskel" as const,
  };
  const prompt = statisticsBoxplotCompareTwoFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("min=5") && !prompt.includes("min=8"), `prompt should not spell out either summary's raw text: ${prompt}`);
});
```

```typescript
// tests/chapter20-grouped-statistics.test.ts
test("grouped-stats.histogram-read.v1: buildPromptDa no longer spells out the interval:frequency table as text", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], frequencies: [10, 40, 30, 20], fromIndex: 1, toIndex: 1, askFor: "hoejeste-interval" as const };
  const prompt = groupedStatsHistogramReadFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("[0;10["), `prompt should not spell out the raw interval table any more: ${prompt}`);
});

test("grouped-stats.sumkurve-interpolate.v1: buildPromptDa still gives the curve's exact coordinates as text (design ruling: exact-interpolation tolerance needs exact input)", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], cumulativePercents: [0, 10, 50, 80, 100], askFor: "fraktil" as const, targetPercentile: 50 };
  const prompt = groupedStatsSumkurveInterpolateFamily.buildPromptDa(params);
  assert.ok(prompt.includes("(0, 0%)") || prompt.includes("(0,0%)"), `prompt should still give exact coordinates: ${prompt}`);
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx tsx --test tests/chapter19-statistics.test.ts tests/chapter20-grouped-statistics.test.ts`
Expected: the 3 new leak-check tests FAIL (current `buildPromptDa` still includes the raw text);
the sumkurve coordinate-preservation test PASSES already (nothing changed there yet) — confirms the
test itself is meaningful before any implementation changes.

- [ ] **Step 3: Trim the 3 families' `buildPromptDa`, add each family's `xLabel`/axis text, update the dispatch**

For each of `statistics-boxplot.read-and-interpret.v1` and `.compare-two.v1`: replace the
`summary`/`describeSummary` text in `buildPromptDa` with a framing sentence naming only the
dataset's topic and unit (e.g. `"Et boksplot viser rejsetider (minutter) for en klasse."` /
`"To boksplot viser rejsetider (minutter) for to klasser, klasse A og klasse B."`), keeping each
template's own question sentence unchanged. For `grouped-stats.histogram-read.v1`: replace the
`tableText` sentence with a framing sentence naming the dataset's topic and unit, keeping the
question. Do not change `buildExplanationDa` or `buildAnswerKey` in any family — the explanation
still legitimately states the full numbers once the student has already answered.

In `generated-exercise-visual-aids.tsx`, add `xLabel` to each of the 4 existing `StatisticalChartBoard`
spec literals: `"Rejsetid (minutter)"` for both boxplot dispatches, `"Rejsetid (minutter)"` for the
histogram dispatch, `"Rejsetid (minutter)"` for the sumkurve dispatch (every one of these 4
families' own boundaryParams/manuscript framing already uses minutes as the running example — reuse
that unit text verbatim rather than inventing a new one per family).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx tsx --test tests/chapter19-statistics.test.ts tests/chapter20-grouped-statistics.test.ts`
Expected: PASS, all tests in both files (new and pre-existing).

Run: `npx tsc --noEmit`
Expected: clean — every `StatisticalChartSpec` call site now supplies `xLabel`.

- [ ] **Step 5: Commit**

```bash
git add src/components/lessons/generated-exercise-visual-aids.tsx \
  src/lib/exercise-generation/families/statistics-boxplot-read-and-interpret.ts \
  src/lib/exercise-generation/families/statistics-boxplot-compare-two.ts \
  src/lib/exercise-generation/families/grouped-stats-histogram-read.ts \
  src/lib/exercise-generation/families/grouped-stats-sumkurve-interpolate.ts \
  tests/chapter19-statistics.test.ts tests/chapter20-grouped-statistics.test.ts
git commit -m "fix: make the rendered chart the real data source for 3 statistics families, add axis labels to all 4"
```

---

### Task 4: e2e — the chart, not the prompt, is where the data now lives

**Files:**
- Modify: `e2e/statistical-chart-board.spec.ts`

**Interfaces:**
- Consumes Task 3's trimmed prompts and the existing `beforeAll`/`afterAll` temporary-approval
  pattern already in this file (both families it exercises, `statistics-boxplot.read-and-
  interpret.v1` and `grouped-stats.histogram-read.v1`, are already in its `FAMILIES` array from
  Phase 1 — no change needed to that array).
- Produces: nothing for later tasks — this is the plan's final task.

- [ ] **Step 1: Write the failing assertion that the boxplot prompt no longer leaks the summary**

Add to the existing HF-MAT-C-19-19 test (after its current landmark-label assertions): assert the
prompt text does NOT match `/min\s*=/i` — the strongest possible real-browser proof the trim in
Task 3 actually reached the page a student sees, not just the unit-tested function in isolation.

```typescript
const promptText = (await page.locator("main p.font-medium").first().textContent()) ?? "";
expect(promptText).not.toMatch(/min\s*=/i);
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run test:e2e:isolated -- statistical-chart-board.spec.ts`
Expected: FAIL at the new assertion (the live site still serves the untrimmed prompt, since Task 3
hasn't deployed yet from this test's point of view — if Task 3 already landed by the time this step
runs, this instead documents that the assertion is live and correct; either way, read the actual
failure/pass reason rather than assuming).

- [ ] **Step 3: Confirm it passes against the real implementation**

Since Tasks 1-3 already changed the real `buildPromptDa`, this step is simply re-running the suite
after confirming Step 2's result reflects the pre-Task-3 state; no further code change should be
needed here.

Run: `npm run test:e2e:isolated -- statistical-chart-board.spec.ts`
Expected: PASS, 2/2.

- [ ] **Step 4: Run the full isolated e2e suite once, for this plan's milestone**

Run: `npm run test:e2e:isolated`
Expected: PASS, no new failures (per CLAUDE.md's own resource-contention note, run this alone — not
alongside `tsc`/lint/unit tests in parallel).

- [ ] **Step 5: Commit**

```bash
git add e2e/statistical-chart-board.spec.ts
git commit -m "test: e2e-verify the boxplot prompt no longer leaks its summary now that the chart carries it"
```
