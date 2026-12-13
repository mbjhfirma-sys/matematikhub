# Statistical Visualization Phase 2B — Genuine Chart Construction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement directive §3's genuine chart construction for HF-MAT-C-19-18 ("Tegning af boksplot") and HF-MAT-C-20-10 ("Hvad er en sumkurve?") — students drag/nudge real JSXGraph points into correct position to build a boxplot and a sumkurve, graded server-side against the five statistical landmarks (boxplot) and the interval-boundary/cumulative-percent coordinates and curve structure (sumkurve).

**Architecture:** Two new, small, construction-only widget components (NOT inside `StatisticalChartBoard`, which stays the read-only renderer) modeled on `GeneratedPointPlacementExercise.tsx`'s mouse-drag + keyboard-nudge-button pattern. Two new exercise families reuse `OrderedListField`/`DecimalField` (no new answer-kind) exactly as `unit-circle.point-coordinates.v1` already does. One small, additive change to `drawDraggablePoint` (`lockY?: number`) lets the boxplot widget's 5 points move only along the number line.

**Tech Stack:** Next.js/TypeScript, JSXGraph via `MathBoard`/`graph-helpers.ts`, Drizzle/Neon, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-13-statistical-visualization-phase2-design.md` (Phase 2's shared design doc — this plan implements its §3/construction decisions only; §1/§2 are Phase 2A, already shipped).

## Global Constraints

- Construction widgets stay OUT of `StatisticalChartBoard.tsx` (design doc ruling) — each gets its own small component.
- Every point drag must have a keyboard-operable equivalent (CLAUDE.md production mindset + this project's existing stepper convention) — never drag-only.
- `db.transaction()` is unsupported on `drizzle-orm/neon-http`; this plan makes no multi-row atomic writes, so this does not apply, but note it if a later step needs one.
- No paid AI API calls — family approval at the end goes through the existing free `auto-approve-families.ts` path (deterministic math verification + free Claude-Code-review educational review), never a manual "just mark it approved" shortcut.
- JSXGraph/DOM-touching code (`graph-helpers.ts`, the two new widget components' `draw` closures) has no unit-test precedent anywhere in this codebase (confirmed: zero files under `tests/` reference `graph-helpers` or any widget's `draw` callback) — established, existing project convention is that this layer is verified by real-browser e2e only. Follow that convention here too; do not invent a DOM-mocking unit test for it.
- Pure logic (family `generateParams`/`validateParams`/`referenceCheck`/`buildAnswerKey`/etc.) IS unit-testable with `node:test`, same as every existing family — test it there, per TDD.
- Submitted point coordinates are always whole numbers (both widgets use the existing `snapToGrid`/`snapSizeX: 1, snapSizeY: 1` default) — round with `Math.round()` before formatting to a submission string, exactly as `GeneratedPointPlacementExercise.tsx`'s `nudge()` already does, to avoid float-drift mismatches against a `decimalPlaces: 0, absoluteTolerance: 0` answer key.

## Review Focus

- Keyboard-nudged point pushed past the board's edge — must clamp to `viewBounds`, not silently submit an out-of-range coordinate (mirrors `GeneratedPointPlacementExercise.tsx`'s existing `Math.max(-BOUNDS, Math.min(BOUNDS, ...))` clamp; a reasonable student expects the nudge button to just stop at the edge, not do nothing or throw).
- Sumkurve points submitted out of x-order (student drags point 3 left of point 2) — `ordered_list` grading compares position-by-position against the fixed-order expected array, so this naturally grades as incorrect; a test should pin that it fails cleanly (no crash, no false "correct") rather than assume it by inspection.
- Boxplot's 5 points starting stacked at the same initial x — dragging one must not visually hide/block the others permanently (JSXGraph points at the same coordinate still each remain independently draggable since they're backed by separate objects, but confirm this holds under the chosen `size`/hit-target in the real e2e check, not just by code-reading).
- A locked-Y point (`lockY`) dragged with mouse/touch on an axis that also has visible y-gridlines — confirm the point visibbly cannot leave the number line (reads as "sliding along a line," not glitching/jumping), in the real browser check, not just unit-level trust that the JSXGraph function-coordinate mechanism works.
- Mobile-width touch dragging for both new widgets (CLAUDE.md: "verify in an actual browser... desktop and a mobile width when one is available") — the existing point-placement family has presumably already proven JSXGraph touch-drag works in this app, but confirm it explicitly for these two NEW widgets' own board configs (different point counts, different lock behavior) rather than assuming it transfers.

---

### Task 1: `drawDraggablePoint`'s `lockY` option

**Files:**
- Modify: `src/components/math-board/graph-helpers.ts` (the `drawDraggablePoint` function, currently lines 104-125)

**Interfaces:**
- Consumes: nothing new.
- Produces: `drawDraggablePoint(board, initial, onDrag?, style)` now accepts `style.lockY?: number`. When set, the created point's y-coordinate is a JSXGraph function-coordinate fixed at `lockY` (not a free coordinate) — JSXGraph itself then refuses to let a drag move that axis, so no manual snap-back logic is needed. `onDrag(x, y)` still fires with `y === lockY` on every drag. Task 3 (boxplot widget) is this option's only consumer.

- [ ] **Step 1: Manual verification scaffold (no unit test — see Global Constraints)**

There is no existing unit-test harness for this file. Verification for this task happens as part of Task 3's real-browser e2e check (a locked point that visibly cannot leave the axis). Proceed directly to implementation; Task 3's e2e test is this step's actual RED→GREEN proof.

- [ ] **Step 2: Implement the `lockY` option**

```typescript
export function drawDraggablePoint(
  board: JsxBoard,
  initial: [number, number],
  onDrag?: (x: number, y: number) => void,
  style: PointStyle & { snap?: boolean; lockY?: number } = {},
): JsxBoard {
  const snap = style.snap ?? true;
  const lockY = style.lockY;
  const coords = lockY === undefined ? initial : [initial[0], () => lockY];
  const point = board.create("point", coords, {
    name: style.name ?? "",
    withLabel: Boolean(style.name),
    fixed: false,
    size: style.size ?? 4,
    color: style.color ?? BRAND_LIGHT,
    snapToGrid: snap,
    snapSizeX: 1,
    snapSizeY: 1,
  });
  if (onDrag) {
    point.on("drag", () => onDrag(point.X(), point.Y()));
  }
  return point;
}
```

Update the function's doc comment with one line noting `lockY` constrains the point to a horizontal line via a JSXGraph function-coordinate (not a post-hoc snap-back), for the next reader.

- [ ] **Step 3: `npx tsc --noEmit`**

Expected: no new errors.

- [ ] **Step 4: Commit**

```bash
git add src/components/math-board/graph-helpers.ts
git commit -m "feat: add lockY option to drawDraggablePoint for axis-constrained construction points"
```

---

### Task 2: `statistics-boxplot.construct.v1` family

**Files:**
- Create: `src/lib/exercise-generation/families/statistics-boxplot-construct.ts`
- Test: `tests/chapter19-statistics.test.ts` (append — existing file)
- Modify: `src/lib/exercise-generation/families/index.ts` (import + register)

**Interfaces:**
- Consumes: `AnswerField`/`OrderedListField`/`DecimalField` from `@/lib/curriculum-pipeline/answer-kinds` (existing); `verifyByRecomputation` from `../quality/reference-checks` (existing); `randInt`/`Rng` from `../rng` (existing).
- Produces: `statisticsBoxplotConstructFamily: ExerciseFamilyDefinition<BoxplotConstructParams, OrderedListField>` and `export type BoxplotConstructParams = { min: number; q1: number; median: number; q3: number; max: number }`. Task 3's widget imports this family's params shape only implicitly (via the generic instance's `params`), so no direct import is required — but it must know the exact field names (`min, q1, median, q3, max`) and the 5-element answer order (min, q1, median, q3, max).

- [ ] **Step 1: Write the failing tests**

In `tests/chapter19-statistics.test.ts`, add:

```typescript
test("statistics-boxplot.construct.v1 generates strictly increasing landmark values", () => {
  const rng = makeTestRng(1);
  const params = statisticsBoxplotConstructFamily.generateParams(rng, { catalogueCode: "HF-MAT-C-19-18" } as ExerciseLessonContext);
  assert.ok(params.min < params.q1 && params.q1 < params.median && params.median < params.q3 && params.q3 < params.max);
});

test("statistics-boxplot.construct.v1 answer key is the 5 landmarks in min,q1,median,q3,max order", () => {
  const params = { min: 3, q1: 5, median: 8, q3: 11, max: 17 };
  const key = statisticsBoxplotConstructFamily.buildAnswerKey(params);
  assert.equal(key.kind, "ordered_list");
  assert.deepEqual(key.expected.map((f) => (f as { expected: number }).expected), [3, 5, 8, 11, 17]);
});

test("statistics-boxplot.construct.v1 referenceCheck rejects a non-increasing answer key", () => {
  const params = { min: 3, q1: 5, median: 8, q3: 11, max: 17 };
  const badKey = { kind: "ordered_list" as const, expected: [3, 5, 8, 11, 17].map((v, i) => ({ kind: "decimal" as const, expected: i === 4 ? 2 : v, decimalPlaces: 0, absoluteTolerance: 0 })) };
  const result = statisticsBoxplotConstructFamily.referenceCheck(params, badKey);
  assert.equal(result.ok, false);
});
```

(Use whichever existing helper this test file already uses for an `Rng`/`ExerciseLessonContext` — match the file's own established pattern instead of inventing a new one.)

- [ ] **Step 2: Run to verify it fails**

Run: `npx tsx --test tests/chapter19-statistics.test.ts`
Expected: FAIL — `statisticsBoxplotConstructFamily is not defined` (module doesn't exist yet).

- [ ] **Step 3: Implement the family**

Model directly on `src/lib/exercise-generation/families/statistics-boxplot-read-and-interpret.ts`'s `buildCandidate`/`validateParams` (same ranges: `min = randInt(0,20)`, each next landmark `prev + randInt(2,8)` for q1/q3/max, `median = q1 + randInt(1,8)` — copy the exact generator, dropping `askFor` entirely since this family has only one task shape).

```typescript
export type BoxplotConstructParams = { min: number; q1: number; median: number; q3: number; max: number };

export const statisticsBoxplotConstructFamily: ExerciseFamilyDefinition<BoxplotConstructParams, OrderedListField> = {
  familyId: "statistics-boxplot.construct.v1",
  generatorVersion: "statistics-boxplot-construct-v1",
  supportedLessonCodes: ["HF-MAT-C-19-18"],
  requiredConcepts: ["konstruktion-af-boksplot", "fem-statistiske-vaerdier-korrekt-placeret"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],
  // generateParams/validateParams: as above
  // referenceCheck(params, answerKey): assert the 5 values in answerKey.expected are
  //   strictly increasing AND equal params.min/q1/median/q3/max respectively — this
  //   family's "derivation" IS the identity, so referenceCheck's job is catching a
  //   generator/key-building bug, not an independent formula.
  // buildPromptDa(params): present the 5 values as an already-labeled "udvidet
  //   kvartilsæt" per the manuscript's own framing: "Her er et udvidet kvartilsæt for
  //   rejsetider (minutter): minimum {min}, nedre kvartil {q1}, median {median}, øvre
  //   kvartil {q3}, maksimum {max}. Tegn boksplottet ved at placere de fem punkter
  //   korrekt på talaksen."
  // buildAnswerKey(params): OrderedListField of 5 DecimalFields, decimalPlaces: 0,
  //   absoluteTolerance: 0, in [min, q1, median, q3, max] order.
  // buildExplanationDa/buildHintsDa: analogous to read-and-interpret's, but about
  //   WHERE each landmark goes (box between q1/q3, median line inside, whiskers to
  //   min/max), not about computing KB/VB.
  // boundaryParams(): include the manuscript's own two worked examples verbatim:
  //   { min: 3, q1: 5, median: 8, q3: 11, max: 17 } and { min: 2, q1: 4, median: 5, q3: 6, max: 10 }.
};
```

- [ ] **Step 4: Run to verify it passes**

Run: `npx tsx --test tests/chapter19-statistics.test.ts`
Expected: PASS, all tests including the 3 new ones.

- [ ] **Step 5: Register in `families/index.ts`**

Add `import { statisticsBoxplotConstructFamily } from "./statistics-boxplot-construct";` beside the other `statistics-boxplot-*` imports, and `statisticsBoxplotConstructFamily,` beside `statisticsBoxplotCompareTwoFamily,` in the exported array.

- [ ] **Step 6: `npx tsc --noEmit` and full `npm test`**

Expected: tsc clean; full suite green (this touches shared registration, so run the whole suite per CLAUDE.md's risk policy for shared infrastructure — registration is repo-wide).

- [ ] **Step 7: Commit**

```bash
git add src/lib/exercise-generation/families/statistics-boxplot-construct.ts src/lib/exercise-generation/families/index.ts tests/chapter19-statistics.test.ts
git commit -m "feat: add statistics-boxplot.construct.v1 family for HF-MAT-C-19-18"
```

---

### Task 3: Boxplot construction widget

**Files:**
- Create: `src/components/lessons/GeneratedBoxplotConstructionExercise.tsx`
- Modify: `src/lib/lessons/dynamic-widget-kinds.ts` (add `"boxplot-construct"` kind + `"HF-MAT-C-19-18": "boxplot-construct"` entry)
- Modify: `src/components/lessons/dynamic-lesson-widgets.ts` (import + map entry)
- Test: `e2e/statistical-chart-board.spec.ts` (append) — real RED→GREEN happens here, per Global Constraints.

**Interfaces:**
- Consumes: Task 1's `drawDraggablePoint(..., { lockY })`; Task 2's family (`params.min/q1/median/q3/max`, submission shape `string[5]` in that order).
- Produces: a widget registered exactly like every other entry in `dynamic-lesson-widgets.ts` — no new interface for later tasks.

- [ ] **Step 1: Write the failing e2e test**

In `e2e/statistical-chart-board.spec.ts`, append (following that file's own `beforeAll`/`afterAll` approval-row pattern — this is a NEW family, so it needs its own temporary `exerciseFamilyApprovals` row, same as the file's existing precedent):

```typescript
test("HF-MAT-C-19-18 lets a student drag the 5 boxplot landmarks into place and grades the construction", async ({ page }) => {
  const lessonCode = "HF-MAT-C-19-18";
  await signUpTestUser(page, "stat-chart-boxconstruct-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
  if (!lesson) throw new Error(`${lessonCode} not found`);
  await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

  const board = page.locator('div[role="img"]').first();
  await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

  const [instance] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.lessonId, lesson.id)).orderBy(desc(exerciseInstances.createdAt)).limit(1);
  const params = instance?.params as { min: number; q1: number; median: number; q3: number; max: number } | undefined;
  if (!params) throw new Error(`no generated instance/params found for ${lessonCode}`);

  // Keyboard path (the guaranteed-accessible one) — nudge each labeled point
  // to its correct x using the per-point left/right buttons, then check.
  for (const [label, value] of [["min", params.min], ["Q1", params.q1], ["median", params.median], ["Q3", params.q3], ["max", params.max]] as const) {
    const rightButton = page.getByRole("button", { name: `Flyt ${label} til højre` });
    for (let i = 0; i < value; i++) await rightButton.click(); // starting position is 0 for every point
  }
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm run test:e2e:isolated -- -g "HF-MAT-C-19-18"`
Expected: FAIL (route 404s or no such button — widget doesn't exist yet).

- [ ] **Step 3: Implement the widget**

Model on `GeneratedPointPlacementExercise.tsx` structurally (same load-state machine, same `getOrCreateActiveInstance`/`submitGeneratedSingleAnswer`/`markGeneratedHintUsed` calls), but:
- 5 `drawDraggablePoint` calls, each with `{ name: <landmark label>, lockY: 0 }`, all starting at `initial = [0, 0]` (a deliberately un-placed starting state — the manuscript's own worked values never start at 0, so this is never an accidental freebie).
- `viewBounds` computed from the real instance's params: `[-2, params.max + 3, -3, 3]`.
- A live box (polygon) and two whisker segments built from the 5 point OBJECTS themselves (not static coordinate arrays), e.g. `board.create("polygon", [q1Point, q1Point /* top */, q3Point /* top */, q3Point], ...)` — follow `StatisticalChartBoard.tsx`'s existing `drawBoxplotAt` for the exact box/whisker/median-line shape, but build every one of its coordinate arguments from the 5 live point objects (or JSXGraph function-coordinates reading `.X()`/`.Y()` off them) instead of plain numbers, so the shape visibly redraws as points move — this is the one genuinely new rendering technique this task introduces; verify it visually (not just by code-reading) before writing the e2e assertions.
- 5 rows of nudge buttons, one pair (`←`/`→`) per landmark, each `aria-label="Flyt {label} til venstre/højre"`, clamped to `viewBounds`.
- `handleCheck` submits `[Math.round(minPoint.X()), ...].map(String)` in `[min, q1, median, q3, max]` order via `submitGeneratedSingleAnswer`.

- [ ] **Step 4: Register the widget**

In `dynamic-widget-kinds.ts`: add `"boxplot-construct"` to the `DynamicWidgetKind` union and `"HF-MAT-C-19-18": "boxplot-construct"` to `DYNAMIC_WIDGET_KIND_BY_LESSON` (replacing its current absence — this lesson has no entry today).
In `dynamic-lesson-widgets.ts`: import `GeneratedBoxplotConstructionExercise` and add it to `WIDGET_COMPONENT_BY_KIND`.

- [ ] **Step 5: Run to verify it passes**

Run: `npm run test:e2e:isolated -- -g "HF-MAT-C-19-18"`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/lessons/GeneratedBoxplotConstructionExercise.tsx src/lib/lessons/dynamic-widget-kinds.ts src/components/lessons/dynamic-lesson-widgets.ts e2e/statistical-chart-board.spec.ts
git commit -m "feat: add boxplot construction widget for HF-MAT-C-19-18"
```

---

### Task 4: `grouped-stats.sumkurve-construct.v1` family

**Files:**
- Create: `src/lib/exercise-generation/families/grouped-stats-sumkurve-construct.ts`
- Test: `tests/chapter20-grouped-statistics.test.ts` (append)
- Modify: `src/lib/exercise-generation/families/index.ts`

**Interfaces:**
- Consumes: same shared utilities as Task 2.
- Produces: `groupedStatsSumkurveConstructFamily: ExerciseFamilyDefinition<SumkurveConstructParams, OrderedListField>` with `export type SumkurveConstructParams = { boundaries: number[]; frequenciesPercent: number[] }` (the GIVEN table — frequencies, not cumulative percents; the family derives cumulative percents internally for the answer key). Task 5's widget needs `params.boundaries`/`params.frequenciesPercent` and the derived point order: `(boundaries[0], 0), (boundaries[1], cum[0]), ..., (boundaries[n], 100)` — n+1 points, flattened to `2(n+1)` submission fields `[x0,y0,x1,y1,...]`.

- [ ] **Step 1: Write the failing tests**

```typescript
test("grouped-stats.sumkurve-construct.v1 generates frequencies summing to 100", () => {
  const rng = makeTestRng(1);
  const params = groupedStatsSumkurveConstructFamily.generateParams(rng, { catalogueCode: "HF-MAT-C-20-10" } as ExerciseLessonContext);
  assert.equal(params.frequenciesPercent.reduce((a, b) => a + b, 0), 100);
  assert.equal(params.boundaries.length, params.frequenciesPercent.length + 1);
});

test("grouped-stats.sumkurve-construct.v1 answer key starts at 0% and ends at 100%", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20] };
  const key = groupedStatsSumkurveConstructFamily.buildAnswerKey(params);
  const flat = key.expected.map((f) => (f as { expected: number }).expected);
  assert.deepEqual(flat, [0, 0, 10, 10, 20, 50, 30, 80, 40, 100]); // manuscript's own worked example
});

test("grouped-stats.sumkurve-construct.v1 referenceCheck rejects a non-monotonic cumulative sequence", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20] };
  const flat = [0, 0, 10, 10, 20, 50, 30, 30, 40, 100]; // y goes 50 -> 30: decreasing
  const badKey = { kind: "ordered_list" as const, expected: flat.map((v) => ({ kind: "decimal" as const, expected: v, decimalPlaces: 0, absoluteTolerance: 0 })) };
  const result = groupedStatsSumkurveConstructFamily.referenceCheck(params, badKey);
  assert.equal(result.ok, false);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx tsx --test tests/chapter20-grouped-statistics.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement the family**

```typescript
export type SumkurveConstructParams = { boundaries: number[]; frequenciesPercent: number[] };
```

Generator: reuse `grouped-stats-sumkurve-interpolate.ts`'s `buildCurve` approach (random `start`, `width`, `intervalCount` 3-4, random weights rounded to sum 100) but return `{ boundaries, frequenciesPercent }` (NOT pre-summed cumulative percents — this family's whole point is that the student does the summing by placing points, so cumulative percents are derived only inside `buildAnswerKey`/`referenceCheck`, never exposed as a param). `validateParams` checks `frequenciesPercent` sums to exactly 100, `boundaries` strictly increasing, `boundaries.length === frequenciesPercent.length + 1`.

`buildAnswerKey`: compute `cumulative = [0, ...running sums]`, return an `OrderedListField` of `2*(n+1)` `DecimalField`s (`decimalPlaces: 0, absoluteTolerance: 0`), flattened as `[boundaries[0], cumulative[0], boundaries[1], cumulative[1], ...]`.

`referenceCheck`: re-derive the SAME cumulative sequence independently from `params.frequenciesPercent` (a fresh running-sum loop, not calling `buildAnswerKey` again) and confirm every x is strictly increasing, every y is non-decreasing, y starts at 0 and ends at 100, and the x/y pairs match `answerKey.expected` pairwise — catching a generator/key-building bug exactly as Task 2's referenceCheck does.

`buildPromptDa`: present the table textually (boundaries + frequencies, per the manuscript's own framing: "Her er en grupperet tabel over rejsetider (minutter): intervallerne er {b0}-{b1}, {b1}-{b2}, ... med frekvenser {f0}%, {f1}%, ... Opbyg sumkurven ved at placere punkterne korrekt."), never the cumulative percents (those are the derived answer).

`boundaryParams()`: include the manuscript's own worked example verbatim: `{ boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20] }`.

- [ ] **Step 4: Run to verify it passes**

Run: `npx tsx --test tests/chapter20-grouped-statistics.test.ts`
Expected: PASS.

- [ ] **Step 5: Register in `families/index.ts`**

- [ ] **Step 6: `npx tsc --noEmit` and full `npm test`**

- [ ] **Step 7: Commit**

```bash
git add src/lib/exercise-generation/families/grouped-stats-sumkurve-construct.ts src/lib/exercise-generation/families/index.ts tests/chapter20-grouped-statistics.test.ts
git commit -m "feat: add grouped-stats.sumkurve-construct.v1 family for HF-MAT-C-20-10"
```

---

### Task 5: Sumkurve construction widget

**Files:**
- Create: `src/components/lessons/GeneratedSumkurveConstructionExercise.tsx`
- Modify: `src/lib/lessons/dynamic-widget-kinds.ts` (add `"sumkurve-construct"` kind + `"HF-MAT-C-20-10": "sumkurve-construct"`)
- Modify: `src/components/lessons/dynamic-lesson-widgets.ts`
- Test: `e2e/statistical-chart-board.spec.ts` (append)

**Interfaces:**
- Consumes: Task 4's family (`params.boundaries`, `params.frequenciesPercent`; submission shape `string[2(n+1)]`, flattened `[x0,y0,x1,y1,...]`).
- Produces: nothing further downstream.

- [ ] **Step 1: Write the failing e2e test**

```typescript
test("HF-MAT-C-20-10 lets a student place sumkurve points and grades the construction", async ({ page }) => {
  const lessonCode = "HF-MAT-C-20-10";
  await signUpTestUser(page, "stat-chart-sumconstruct-e2e");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, lessonCode)).limit(1);
  if (!lesson) throw new Error(`${lessonCode} not found`);
  await page.goto(`/lessons/${lesson.id}/practice-dynamic`);

  const board = page.locator('div[role="img"]').first();
  await expect(board.locator("svg")).toBeVisible({ timeout: 10000 });

  const [instance] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.lessonId, lesson.id)).orderBy(desc(exerciseInstances.createdAt)).limit(1);
  const params = instance?.params as { boundaries: number[]; frequenciesPercent: number[] } | undefined;
  if (!params) throw new Error(`no generated instance/params found for ${lessonCode}`);

  let running = 0;
  const cumulative = [0, ...params.frequenciesPercent.map((f) => (running += f))];
  // Select each point in turn (Næste punkt) and nudge it to its correct (x, y).
  for (let i = 0; i < params.boundaries.length; i++) {
    const rightButton = page.getByRole("button", { name: "Flyt punkt til højre" });
    const upButton = page.getByRole("button", { name: "Flyt punkt op" });
    for (let s = 0; s < params.boundaries[i]; s++) await rightButton.click();
    for (let s = 0; s < cumulative[i]; s++) await upButton.click();
    if (i < params.boundaries.length - 1) await page.getByRole("button", { name: "Næste punkt" }).click();
  }
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm run test:e2e:isolated -- -g "HF-MAT-C-20-10"`
Expected: FAIL.

- [ ] **Step 3: Implement the widget**

Same load-state/action-call structure as Task 3. Differences:
- `n+1` points (`n = boundaries.length - 1`), all starting at `[boundaries[0], 0]`, each named `"P0".."Pn"`.
- A "current point" index in state, with "Forrige punkt"/"Næste punkt" buttons to switch it, and 4 nudge buttons (`←`/`→`/`↑`/`↓`, generic `aria-label`s, not per-point — only one point is ever "active" for nudging at a time, exactly `GeneratedPointPlacementExercise.tsx`'s own 4-button convention, just re-targeted to whichever point is currently selected) that call `points[current].moveTo(...)` clamped to `viewBounds`.
- A live polyline connecting the `n+1` point objects in order (built from the point objects, not static coordinates), so the curve visibly updates as points move.
- `viewBounds` from `[boundaries[0] - 2, boundaries[n] + 2, -10, 110]`.
- `handleCheck` submits the flattened `[x0,y0,x1,y1,...]` (rounded) via `submitGeneratedSingleAnswer`.

- [ ] **Step 4: Register the widget** (same pattern as Task 3 Step 4)

- [ ] **Step 5: Run to verify it passes**

Run: `npm run test:e2e:isolated -- -g "HF-MAT-C-20-10"`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/lessons/GeneratedSumkurveConstructionExercise.tsx src/lib/lessons/dynamic-widget-kinds.ts src/components/lessons/dynamic-lesson-widgets.ts e2e/statistical-chart-board.spec.ts
git commit -m "feat: add sumkurve construction widget for HF-MAT-C-20-10"
```

---

### Task 6: Integration verification and publication

**Files:** none new — verification and the existing family-approval script only.

- [ ] **Step 1: Full verification suite**

Run, in order: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e:isolated` (full suite, not just `-g`). Expected: all clean/green. This is the milestone run per CLAUDE.md's risk-based policy — the first full run since Task 1.

- [ ] **Step 2: Mobile-width manual check**

Open both new widgets at a mobile viewport width in a real browser (or Playwright at a mobile viewport) and confirm touch-drag and the nudge buttons both work and are legible — per CLAUDE.md's UI verification requirement and this plan's Review Focus item on mobile touch dragging.

- [ ] **Step 3: Run the existing family-approval process**

Run `tools/curriculum-pipeline/auto-approve-families.ts` with the two new family IDs (`statistics-boxplot.construct.v1`, `grouped-stats.sumkurve-construct.v1`) against the real `DATABASE_URL`, confirming the host matches production first (per that script's own `--confirm-db` guard) — this is the directive's own "use the existing family review and approval process for changed content," not a new mechanism. Read its output; if either family comes back `needs_changes`, fix the root cause (never force an approval row) and rerun.

- [ ] **Step 4: Ledger note (progress only — the consolidated Phase-2 ledger entry still waits for Plan C)**

Append one line to this plan's own SDD progress ledger recording the approval outcome for both families. Do not touch `MATHHUB_IMPLEMENTATION_LEDGER.md`/`SESSION_HANDOVER.md`/the coverage report yet — those are updated once, consolidated, after Plan C (per the earlier Phase-2-wide ruling already in force).

- [ ] **Step 5: Commit** (only if Step 1-3 produced any fix commits beyond Tasks 1-5's own — otherwise nothing to commit here)
