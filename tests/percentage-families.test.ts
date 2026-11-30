import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { percentageBasicsConvertFamily } from "../src/lib/exercise-generation/families/percentage-basics";
import { percentageCalculateOfQuantityFamily, percentageCalculateShareFamily, percentageCalculateFindOriginalFamily } from "../src/lib/exercise-generation/families/percentage-calculate";
import { percentageGrowthRateFamily, percentageGrowthFactorFamily } from "../src/lib/exercise-generation/families/percentage-rate";
import { percentageApplyFactorFamily, percentageFindRateFamily, percentageRepeatedFamily } from "../src/lib/exercise-generation/families/percentage-change";
import { percentagePointsFamily } from "../src/lib/exercise-generation/families/percentage-points";

/**
 * Coverage for the 10 chapter-07 "Procentregning" families (Batch C).
 * Every `independentValue` below recomputes the expected answer from a
 * DIFFERENT path than the family's own `buildAnswerKey` wherever the
 * params make that possible (e.g. recomputing a percentage from `part`
 * and `whole` rather than trusting the stored `percent` field) — the
 * same discipline `tests/linear-equations-and-formulas.test.ts` applies.
 */

function checkNumericFamily<TParams>(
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
    for (const seed of ["1", "2", "42", "hello-world"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context), `seed ${seed} did not reproduce identically`);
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
    for (let i = 0; i < 80; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const outcome = gradeAnswerField(answerKey, independentValue(params));
      assert.ok(outcome.correct, `seed ${i}: independent value ${independentValue(params)} was graded incorrect against ${JSON.stringify(answerKey)} (params: ${JSON.stringify(params)})`);
    }
  });

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    assert.ok(family.buildPromptDa(params).length > 0);
    assert.ok(family.buildExplanationDa(params).length > 0);
    assert.ok(family.buildHintsDa(params).every((h) => h.length > 0) && family.buildHintsDa(params).length >= 1);
  });
}

// HF-MAT-C-07-01
checkNumericFamily(percentageBasicsConvertFamily, (p) => (p.direction === "to_decimal" ? p.percentWhole / 100 : p.percentWhole), 10);

// HF-MAT-C-07-02
checkNumericFamily(percentageCalculateOfQuantityFamily, (p) => (p.percent / 100) * p.baseAmount, 10);

// HF-MAT-C-07-03 — recompute the percentage from part/whole, never reading params.percent.
checkNumericFamily(percentageCalculateShareFamily, (p) => (p.part / p.whole) * 100, 15);

// HF-MAT-C-07-04 — recover `original` from resultNumerator/percent, never reading params.original.
checkNumericFamily(
  percentageCalculateFindOriginalFamily,
  (p) => {
    const result = p.resultNumerator / 100;
    const factor = p.scenario === "discount" ? (100 - p.percent) / 100 : (100 + p.percent) / 100;
    return result / factor;
  },
  15,
);

// HF-MAT-C-07-05
checkNumericFamily(
  percentageGrowthRateFamily,
  (p) => (p.direction === "percent_to_rate" ? p.percentSigned / 100 : (p.percentSigned / 100) * p.baseAmount),
  15,
);

// HF-MAT-C-07-06 — round-trip through F to recompute r independently.
checkNumericFamily(
  percentageGrowthFactorFamily,
  (p) => {
    const factor = 1 + p.percentSigned / 100;
    return p.direction === "rate_to_factor" ? factor : Math.round((factor - 1) * 100);
  },
  15,
);

// HF-MAT-C-07-07 — alternate arithmetic path (add the change, don't multiply by the factor).
checkNumericFamily(percentageApplyFactorFamily, (p) => p.baseAmount + (p.baseAmount * p.percentSigned) / 100, 10);

// HF-MAT-C-07-08 — derive `after` from before/percentSigned (unavoidable), then recompute r by DIVISION.
checkNumericFamily(
  percentageFindRateFamily,
  (p) => {
    const after = (p.before * (100 + p.percentSigned)) / 100;
    const r = after / p.before - 1;
    return p.answerUnit === "rate" ? r : r * 100;
  },
  15,
);

// HF-MAT-C-07-09 — recompute via floating-point factors, cross-checking the family's integer-arithmetic version.
checkNumericFamily(
  percentageRepeatedFamily,
  (p) => {
    const f1 = 1 + p.percent1 / 100;
    const f2 = 1 + p.percent2 / 100;
    return (f1 * f2 - 1) * 100;
  },
  15,
);

// HF-MAT-C-07-10 — recompute toPercent from the ratio (not stored), then both directions by division.
checkNumericFamily(
  percentagePointsFamily,
  (p) => {
    const toPercent = (p.fromPercent * p.ratio.numerator) / p.ratio.denominator;
    if (p.direction === "points") return toPercent - p.fromPercent;
    return ((toPercent - p.fromPercent) / p.fromPercent) * 100;
  },
  10,
);

void test("percentage-basics.convert.v1: roughly 30% of instances are above 100%, confirming the lesson's own point is actually exercised", () => {
  const context = getLessonContext("HF-MAT-C-07-01");
  let aboveHundred = 0;
  const total = 300;
  for (let i = 0; i < total; i++) {
    const rng = createRng(`above-hundred-check:${i}`);
    const params = percentageBasicsConvertFamily.generateParams(rng, context);
    if (params.percentWhole > 100) aboveHundred++;
  }
  assert.ok(aboveHundred > total * 0.15 && aboveHundred < total * 0.45, `expected roughly 30% above 100%, got ${aboveHundred}/${total}`);
});

void test("percentage-change.repeated.v1: the misconception note (sum != net) appears whenever the two percents genuinely differ in that way", () => {
  const context = getLessonContext("HF-MAT-C-07-09");
  for (let i = 0; i < 60; i++) {
    const rng = createRng(`misconception-check:${i}`);
    const params = percentageRepeatedFamily.generateParams(rng, context);
    const netPercent = ((100 + params.percent1) * (100 + params.percent2) - 10000) / 100;
    const naiveSum = params.percent1 + params.percent2;
    const explanation = percentageRepeatedFamily.buildExplanationDa(params);
    if (naiveSum !== netPercent) {
      assert.match(explanation, /IKKE blot kan lægges sammen/);
    }
  }
});
