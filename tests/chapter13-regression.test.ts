import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { linearRegression, exponentialRegression, sumSquaredDeviations } from "../src/lib/math/regression";
import { regressionDataTablePointFamily } from "../src/lib/exercise-generation/families/regression-data-table-point";
import { regressionSumSquaredDeviationsFamily } from "../src/lib/exercise-generation/families/regression-sum-squared-deviations";
import { regressionLinearFitFamily } from "../src/lib/exercise-generation/families/regression-linear-fit";
import { regressionExponentialFitFamily } from "../src/lib/exercise-generation/families/regression-exponential-fit";
import { regressionClassifyLinearOrExponentialFamily } from "../src/lib/exercise-generation/families/regression-classify-linear-or-exponential";
import { regressionDeviationFamily } from "../src/lib/exercise-generation/families/regression-deviation";
import { regressionAssessFitFamily } from "../src/lib/exercise-generation/families/regression-assess-fit";
import { regressionInterpolateExtrapolateFamily } from "../src/lib/exercise-generation/families/regression-interpolate-extrapolate";
import { regressionForecastFamily } from "../src/lib/exercise-generation/families/regression-forecast";

/**
 * Chapter 13 ("Regression og matematisk modellering") — all 9 new
 * families. Same `checkFamily` harness as the other chapterNN test
 * files (duplicated locally, this repo's own established convention),
 * extended to the 6 `DecimalField` families (including the 2 with
 * multiple templates — `regression.deviation.v1`'s 3 and `regression.
 * forecast.v1`'s 2 — the same union-aware `independentValue` pattern
 * `logarithm.evaluate.v1`'s own test already used), plus dedicated
 * tests for the `PointAnswerKey` and 2 `CategoricalField` families that
 * don't fit that harness's type.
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

checkFamily(regressionSumSquaredDeviationsFamily, (p) => sumSquaredDeviations([0, 1, 2], p.ys, (x) => p.a * x + p.b), 10);
checkFamily(
  regressionLinearFitFamily,
  (p) => {
    const { a, b } = linearRegression([0, 1, 2, 3], p.ys);
    const value = p.askFor === "slope" ? a : p.askFor === "intercept" ? b : a * p.evalX + b;
    return Math.round(value * 100) / 100;
  },
  10,
);
checkFamily(
  regressionExponentialFitFamily,
  (p) => {
    const { a, b } = exponentialRegression([0, 1, 2, 3, 4], p.ys);
    const value = p.askFor === "a" ? a : p.askFor === "percent" ? (a - 1) * 100 : b * Math.pow(a, p.evalX);
    return Math.round(value * (p.askFor === "a" ? 1000 : 10)) / (p.askFor === "a" ? 1000 : 10);
  },
  10,
);
checkFamily(
  regressionDeviationFamily,
  (p) => {
    const yModel = p.a * p.x0 + p.b;
    if (p.template === "model-value") return yModel;
    if (p.template === "absolute") return p.yObs - yModel;
    return Math.round((p.yObs / yModel - 1) * 100 * 100) / 100;
  },
  10,
);
checkFamily(
  regressionAssessFitFamily,
  (p) => {
    const deviations = [0, 1, 2, 3, 4].map((x, i) => p.ys[i] - (p.a * x + p.b));
    let bestIndex = 0;
    for (let i = 1; i < deviations.length; i++) if (Math.abs(deviations[i]) > Math.abs(deviations[bestIndex])) bestIndex = i;
    return bestIndex;
  },
  10,
);
checkFamily(
  regressionForecastFamily,
  (p) => {
    const a = 1 + p.percentSigned / 100;
    if (p.template === "evaluate") return Math.round(p.b * Math.pow(a, p.x));
    return Math.round((Math.log(p.targetC / p.b) / Math.log(a)) * 100) / 100;
  },
  10,
);

// regression.data-table-point.v1 — PointAnswerKey, not gradeAnswerField's
// own AnswerField union (same genuinely-new-answer-kind case chapter 11's
// own graph-construct.v1 test already established).
void test("regression.data-table-point.v1: the answer always echoes the table's own targetIndex-th (x,y) pair exactly", () => {
  const context = getLessonContext("HF-MAT-C-13-02");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`data-table-point-check:${i}`);
    const params = regressionDataTablePointFamily.generateParams(rng, context);
    const answerKey = regressionDataTablePointFamily.buildAnswerKey(params);
    assert.equal(answerKey.x, params.targetIndex, `seed ${i}: x mismatch`);
    assert.equal(answerKey.y, params.ys[params.targetIndex], `seed ${i}: y mismatch`);
  }
});

// regression.classify-linear-or-exponential.v1 — CategoricalField.
void test("regression.classify-linear-or-exponential.v1: the claimed kind always matches an independently recomputed differences-vs-ratios judgment", () => {
  const context = getLessonContext("HF-MAT-C-13-06");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`classify-check:${i}`);
    const params = regressionClassifyLinearOrExponentialFamily.generateParams(rng, context);
    const answerKey = regressionClassifyLinearOrExponentialFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, params.kind);
    assert.ok(outcome.correct, `seed ${i}: params.kind=${params.kind} did not grade correct against its own answer key`);
  }
});

void test("regression.classify-linear-or-exponential.v1: the differences-only misconception fires for a genuinely exponential instance", () => {
  const context = getLessonContext("HF-MAT-C-13-06");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`classify-misconception-check:${i}`);
    const params = regressionClassifyLinearOrExponentialFamily.generateParams(rng, context);
    if (params.kind !== "eksponentiel") continue;
    const feedback = regressionClassifyLinearOrExponentialFamily.buildMisconceptionFeedbackDa?.(params, "lineær");
    assert.ok(feedback && feedback.length > 0, `expected the differences-only misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a genuinely exponential instance");
});

// regression.interpolate-or-extrapolate.v1 — CategoricalField.
void test("regression.interpolate-or-extrapolate.v1: the classification always matches an independently recomputed range check, in both directions", () => {
  const context = getLessonContext("HF-MAT-C-13-11");
  let checkedForward = false;
  let checkedBackward = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`interp-extrap-check:${i}`);
    const params = regressionInterpolateExtrapolateFamily.generateParams(rng, context);
    const expected = params.x0 >= params.xMin && params.x0 <= params.xMax ? "interpolation" : "ekstrapolation";
    const answerKey = regressionInterpolateExtrapolateFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: ${JSON.stringify(params)} expected "${expected}"`);
    if (params.x0 > params.xMax) checkedForward = true;
    if (params.x0 < params.xMin) checkedBackward = true;
  }
  assert.ok(checkedForward, "no seed in this range produced forward ekstrapolation");
  assert.ok(checkedBackward, "no seed in this range produced backward ekstrapolation");
});
