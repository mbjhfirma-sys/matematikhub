import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { statisticsBasicsDescribeDatasetFamily } from "../src/lib/exercise-generation/families/statistics-basics-describe-dataset";
import { statisticsBasicsFrequencyTableFamily } from "../src/lib/exercise-generation/families/statistics-basics-frequency-table";
import { statisticsBasicsMeanVsMedianFamily } from "../src/lib/exercise-generation/families/statistics-basics-mean-vs-median";
import { statisticsQuartilesQuartileSetFamily } from "../src/lib/exercise-generation/families/statistics-quartiles-quartile-set";
import { statisticsQuartilesOutlierClassificationFamily } from "../src/lib/exercise-generation/families/statistics-quartiles-outlier-classification";
import { statisticsBoxplotReadAndInterpretFamily } from "../src/lib/exercise-generation/families/statistics-boxplot-read-and-interpret";
import { statisticsBoxplotCompareTwoFamily } from "../src/lib/exercise-generation/families/statistics-boxplot-compare-two";
import { statisticsBoxplotConstructFamily } from "../src/lib/exercise-generation/families/statistics-boxplot-construct";
import { statisticsBarChartReadFamily } from "../src/lib/exercise-generation/families/statistics-bar-chart-read";

/**
 * Chapter 19 (Ugrupperet statistik) — all 7 new families. Same
 * `checkFamily` harness as the other chapterNN test files (duplicated
 * locally, this repo's own established convention) for the 3 pure
 * `DecimalField` families, plus dedicated tests for the 4 families
 * whose answer kind varies per generated instance (sometimes
 * `DecimalField`, sometimes `CategoricalField`, via a shared
 * `AnswerField` type) — a new pattern this chapter introduces,
 * confirmed safe by direct reading of `GeneratedNumericExercise.tsx`
 * (a plain text input + server-side `gradeAnswerField`, no client-side
 * branching on answer kind) before relying on it.
 */

function checkFamily<TParams>(
  family: {
    familyId: string;
    generatorVersion: string;
    supportedLessonCodes: readonly string[];
    generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => TParams;
    validateParams: (params: TParams) => string[];
    buildPromptDa: (params: TParams) => string;
    buildExplanationDa: (params: TParams) => string;
    buildHintsDa: (params: TParams) => string[];
    buildAnswerKey: (params: TParams) => { kind: "decimal"; expected: number; decimalPlaces: number; absoluteTolerance: number };
  },
  independentValue: (params: TParams) => number,
  minDiversity: number,
) {
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context));
    }
  });

  void test(`${family.familyId}: distinct seeds produce real diversity`, () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const rng = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${i}`);
      seen.add(JSON.stringify(family.generateParams(rng, context)));
    }
    assert.ok(seen.size >= minDiversity, `expected at least ${minDiversity} distinct instances, got ${seen.size}`);
  });

  void test(`${family.familyId}: property — generateParams's own output always passes validateParams`, () => {
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:${family.familyId}:${seed}`);
        const params = family.generateParams(rng, context);
        assert.deepEqual(family.validateParams(params), []);
      }),
      { numRuns: 200 },
    );
  });

  void test(`${family.familyId}: answer key matches an independently recomputed value`, () => {
    for (let i = 0; i < 50; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const expected = independentValue(params);
      const outcome = gradeAnswerField(answerKey as never, expected as never);
      assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
    }
  });

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty and in sync`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    assert.ok(family.buildPromptDa(params).length > 0);
    assert.ok(family.buildExplanationDa(params).length > 0);
    const hints = family.buildHintsDa(params);
    assert.ok(hints.length >= 1 && hints.every((h) => h.length > 0));
  });
}

function sortedMedian(sorted: number[]): number {
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  return n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

checkFamily(
  statisticsBasicsDescribeDatasetFamily,
  (p) => {
    const sorted = [...p.dataset].sort((a, b) => a - b);
    const raw =
      p.askFor === "min" ? sorted[0] : p.askFor === "max" ? sorted[sorted.length - 1] : p.askFor === "count" ? p.dataset.length : p.askFor === "mean" ? p.dataset.reduce((s, v) => s + v, 0) / p.dataset.length : p.askFor === "median" ? sortedMedian(sorted) : sorted[sorted.length - 1] - sorted[0];
    const decimalPlaces = p.askFor === "mean" || p.askFor === "median" ? 2 : 0;
    return Math.round(raw * 10 ** decimalPlaces) / 10 ** decimalPlaces;
  },
  10,
);

checkFamily(
  statisticsBasicsFrequencyTableFamily,
  (p) => {
    const total = p.frequencies.reduce((s, f) => s + f, 0);
    let raw: number;
    if (p.askFor === "hyppighed") raw = p.frequencies[p.targetIndex];
    else if (p.askFor === "frekvens") raw = (p.frequencies[p.targetIndex] / total) * 100;
    else if (p.askFor === "kumuleret-frekvens") {
      let running = 0;
      for (let i = 0; i <= p.targetIndex; i++) running += p.frequencies[i];
      raw = (running / total) * 100;
    } else {
      let sumProducts = 0;
      for (let i = 0; i < p.values.length; i++) sumProducts += p.values[i] * p.frequencies[i];
      raw = sumProducts / total;
    }
    const decimalPlaces = p.askFor === "hyppighed" ? 0 : p.askFor === "middelvaerdi" ? 2 : 1;
    return Math.round(raw * 10 ** decimalPlaces) / 10 ** decimalPlaces;
  },
  10,
);

checkFamily(
  statisticsQuartilesQuartileSetFamily,
  (p) => {
    const sorted = [...p.dataset].sort((a, b) => a - b);
    const n = sorted.length;
    const mid = Math.floor(n / 2);
    const lowerHalf = sorted.slice(0, mid);
    const upperHalf = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
    const q1 = sortedMedian(lowerHalf);
    const q3 = sortedMedian(upperHalf);
    const raw = p.askFor === "q1" ? q1 : p.askFor === "q3" ? q3 : p.askFor === "median" ? sortedMedian(sorted) : p.askFor === "min" ? sorted[0] : p.askFor === "max" ? sorted[n - 1] : q3 - q1;
    return Math.round(raw * 100) / 100;
  },
  10,
);

// statistics-basics.mean-vs-median.v1 — mixed AnswerField (decimal for
// mean/median, categorical "median" for the "unaffected" template).
void test("statistics-basics.mean-vs-median.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-19-10");
  const seenAskFor = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`mean-vs-median-check:${i}`);
    const params = statisticsBasicsMeanVsMedianFamily.generateParams(rng, context);
    seenAskFor.add(params.askFor);
    const dataset = [...params.baseDataset];
    dataset[dataset.length - 1] = params.outlierValue;
    const answerKey = statisticsBasicsMeanVsMedianFamily.buildAnswerKey(params);
    if (params.askFor === "unaffected") {
      const outcome = gradeAnswerField(answerKey, "median");
      assert.ok(outcome.correct, `seed ${i}: expected "median" to be accepted`);
    } else {
      const sorted = [...dataset].sort((a, b) => a - b);
      const expected = params.askFor === "mean" ? dataset.reduce((s, v) => s + v, 0) / dataset.length : sortedMedian(sorted);
      const outcome = gradeAnswerField(answerKey, Math.round(expected * 100) / 100);
      assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect`);
    }
  }
  assert.deepEqual(seenAskFor, new Set(["mean", "median", "unaffected"]));
});

// statistics-quartiles.outlier-classification.v1 — mixed AnswerField.
void test("statistics-quartiles.outlier-classification.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-19-16");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`outlier-check:${i}`);
    const params = statisticsQuartilesOutlierClassificationFamily.generateParams(rng, context);
    const sorted = [...params.dataset].sort((a, b) => a - b);
    const n = sorted.length;
    const mid = Math.floor(n / 2);
    const lowerHalf = sorted.slice(0, mid);
    const upperHalf = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
    const q1 = sortedMedian(lowerHalf);
    const q3 = sortedMedian(upperHalf);
    const kb = q3 - q1;
    const lower = q1 - 1.5 * kb;
    const upper = q3 + 1.5 * kb;
    const answerKey = statisticsQuartilesOutlierClassificationFamily.buildAnswerKey(params);
    if (params.askFor === "er-outlier") {
      const expected = params.targetValue < lower || params.targetValue > upper ? "ja" : "nej";
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `seed ${i}: expected "${expected}"`);
    } else {
      const expected = params.askFor === "nedre-graense" ? lower : upper;
      const outcome = gradeAnswerField(answerKey, Math.round(expected * 100) / 100);
      assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect`);
    }
  }
});

// statistics-boxplot.read-and-interpret.v1 — mixed AnswerField.
void test("statistics-boxplot.read-and-interpret.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-19-19");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`boxplot-read-check:${i}`);
    const params = statisticsBoxplotReadAndInterpretFamily.generateParams(rng, context);
    const answerKey = statisticsBoxplotReadAndInterpretFamily.buildAnswerKey(params);
    if (params.askFor === "mindst-halvdelen-paastand") {
      const outcome = gradeAnswerField(answerKey, "sand");
      assert.ok(outcome.correct, `seed ${i}: expected "sand" to always be accepted`);
    } else {
      const expected = params.askFor === "kvartilbredde" ? params.q3 - params.q1 : params.max - params.min;
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect`);
    }
  }
});

// statistics-boxplot.compare-two.v1 — mixed AnswerField.
void test("statistics-boxplot.compare-two.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-19-20");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`boxplot-compare-check:${i}`);
    const params = statisticsBoxplotCompareTwoFamily.generateParams(rng, context);
    const answerKey = statisticsBoxplotCompareTwoFamily.buildAnswerKey(params);
    if (params.askFor === "median-forskel") {
      const expected = params.b.median - params.a.median;
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect`);
    } else {
      const expected =
        params.askFor === "stoerst-kvartilbredde"
          ? params.a.q3 - params.a.q1 > params.b.q3 - params.b.q1
            ? "A"
            : "B"
          : params.a.max - params.a.min > params.b.max - params.b.min
            ? "A"
            : "B";
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `seed ${i}: expected "${expected}"`);
    }
  }
});

void test("statistics-boxplot.read-and-interpret.v1: buildPromptDa no longer spells out the five summary values as text", () => {
  const params = { min: 2, q1: 4, median: 6, q3: 9, max: 14, askFor: "kvartilbredde" as const };
  const prompt = statisticsBoxplotReadAndInterpretFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("min=2"), `prompt should not spell out the raw summary text any more: ${prompt}`);
});

void test("statistics-boxplot.compare-two.v1: buildPromptDa no longer spells out either class's five summary values as text", () => {
  const params = {
    a: { min: 5, q1: 10, median: 15, q3: 20, max: 30 },
    b: { min: 8, q1: 18, median: 20, q3: 22, max: 35 },
    askFor: "median-forskel" as const,
  };
  const prompt = statisticsBoxplotCompareTwoFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("min=5") && !prompt.includes("min=8"), `prompt should not spell out either summary's raw text: ${prompt}`);
});

void test("statistics-boxplot.construct.v1: generates strictly increasing landmark values across many seeds", () => {
  const context = getLessonContext("HF-MAT-C-19-18");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`boxplot-construct-check:${i}`);
    const params = statisticsBoxplotConstructFamily.generateParams(rng, context);
    assert.ok(params.min < params.q1 && params.q1 < params.median && params.median < params.q3 && params.q3 < params.max, `seed ${i}: landmarks not strictly increasing: ${JSON.stringify(params)}`);
  }
});

void test("statistics-boxplot.construct.v1: answer key is the 5 landmarks in min,q1,median,q3,max order", () => {
  const params = { min: 3, q1: 5, median: 8, q3: 11, max: 17 };
  const key = statisticsBoxplotConstructFamily.buildAnswerKey(params);
  assert.equal(key.kind, "ordered_list");
  assert.deepEqual(
    key.expected.map((f) => (f as { expected: number }).expected),
    [3, 5, 8, 11, 17],
  );
  const outcome = gradeAnswerField(key, [3, 5, 8, 11, 17]);
  assert.ok(outcome.correct, "the exact landmark values themselves must grade as correct");
});

void test("statistics-boxplot.construct.v1: referenceCheck rejects a non-increasing answer key", () => {
  const params = { min: 3, q1: 5, median: 8, q3: 11, max: 17 };
  const badKey = {
    kind: "ordered_list" as const,
    expected: [3, 5, 8, 11, 2].map((v) => ({ kind: "decimal" as const, expected: v, decimalPlaces: 0, absoluteTolerance: 0 })),
  };
  const result = statisticsBoxplotConstructFamily.referenceCheck!(params, badKey);
  assert.equal(result.ok, false);
});

void test("statistics-boxplot.construct.v1: referenceCheck rejects an answer key that doesn't match the given params", () => {
  const params = { min: 3, q1: 5, median: 8, q3: 11, max: 17 };
  const mismatchedKey = statisticsBoxplotConstructFamily.buildAnswerKey({ min: 1, q1: 2, median: 3, q3: 4, max: 5 });
  const result = statisticsBoxplotConstructFamily.referenceCheck!(params, mismatchedKey);
  assert.equal(result.ok, false);
});

void test("statistics-boxplot.construct.v1: boundaryParams all pass validateParams", () => {
  const boundary = statisticsBoxplotConstructFamily.boundaryParams?.() ?? [];
  assert.ok(boundary.length >= 2);
  for (const params of boundary) {
    assert.deepEqual(statisticsBoxplotConstructFamily.validateParams(params), []);
  }
});

void test("statistics-bar-chart.read.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-19-06");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`bar-chart-read-check:${i}`);
    const params = statisticsBarChartReadFamily.generateParams(rng, context);
    const answerKey = statisticsBarChartReadFamily.buildAnswerKey(params);
    const total = params.heights.reduce((a, b) => a + b, 0);
    let expected: number;
    if (params.askFor === "laes-hyppighed") {
      expected = params.heights[params.categories.indexOf(params.targetCategory!)];
    } else if (params.askFor === "find-typetal") {
      const maxHeight = Math.max(...params.heights);
      expected = params.categories[params.heights.indexOf(maxHeight)];
    } else if (params.askFor === "andel-mindst") {
      const sum = params.categories.reduce((s, c, idx) => (c >= params.thresholdCategory! ? s + params.heights[idx] : s), 0);
      expected = Math.round((sum / total) * 1000) / 10;
    } else {
      const sum = params.categories.reduce((s, c, idx) => (c <= params.thresholdCategory! ? s + params.heights[idx] : s), 0);
      expected = Math.round((sum / total) * 1000) / 10;
    }
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i} (${params.askFor}): independent value ${expected} was graded incorrect`);
  }
});

void test("statistics-bar-chart.read.v1: find-typetal never generates a tied maximum height", () => {
  const context = getLessonContext("HF-MAT-C-19-06");
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`bar-chart-tie-check:${i}`);
    const params = statisticsBarChartReadFamily.generateParams(rng, context);
    if (params.askFor !== "find-typetal") continue;
    const maxHeight = Math.max(...params.heights);
    assert.equal(params.heights.filter((h) => h === maxHeight).length, 1, `seed ${i}: tied maximum height ${JSON.stringify(params.heights)}`);
  }
});

void test("statistics-bar-chart.read.v1: boundaryParams matches the manuscript's own worked example", () => {
  const boundary = statisticsBarChartReadFamily.boundaryParams?.() ?? [];
  assert.ok(boundary.length >= 2);
  for (const params of boundary) {
    assert.deepEqual(statisticsBarChartReadFamily.validateParams(params), []);
  }
  const manuscriptLike = boundary.find((p) => p.categories.length === 4 && p.heights.includes(8));
  assert.ok(manuscriptLike, "expected a boundary instance matching the manuscript's 4/8/6/2 example");
});

void test("all four mixed-AnswerField statistics families: boundaryParams all pass validateParams", () => {
  const families = [statisticsBasicsMeanVsMedianFamily, statisticsQuartilesOutlierClassificationFamily, statisticsBoxplotReadAndInterpretFamily, statisticsBoxplotCompareTwoFamily];
  for (const family of families) {
    const boundary = family.boundaryParams?.() ?? [];
    assert.ok(boundary.length >= 2, `${family.familyId} should define at least 2 boundaryParams`);
    for (const params of boundary) {
      assert.deepEqual(family.validateParams(params as never), [], `${family.familyId}: boundary instance ${JSON.stringify(params)} must itself pass validateParams`);
    }
  }
});
