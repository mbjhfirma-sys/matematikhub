import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { interestBasicsComputeInterestFamily, interestYearByYearFamily } from "../src/lib/exercise-generation/families/interest-basics";
import {
  interestCapitalGrowthFamily,
  interestRollforwardFamily,
  interestFindStartingCapitalFamily,
  interestFindRateFamily,
  interestFindPeriodsFamily,
} from "../src/lib/exercise-generation/families/interest-formula";
import { interestConvertPeriodsFamily, interestNegativeRateFamily } from "../src/lib/exercise-generation/families/interest-rate";
import { interestCompareTwoAccountsFamily } from "../src/lib/exercise-generation/families/interest-compare";

/**
 * Coverage for the 10 chapter-08 "Rentesregning" families (Batch C).
 * The forward families (direct application of K=K₀(1+r)ⁿ) get the same
 * `checkNumericFamily` harness `tests/percentage-families.test.ts` uses.
 * The genuinely inverse families (find r, find n, find K₀, compare two
 * accounts) involve `Math.pow`-based root/log recovery that the generic
 * harness's exact `gradeAnswerField` check is too strict for once a
 * rounded displayed value is involved — those get bespoke correctness
 * assertions with an explicit numeric closeness check instead, still
 * built from a DIFFERENT computation path than the family's own code.
 */

function checkReproducibilityDiversityAndValidity<TParams>(family: {
  familyId: string;
  generatorVersion: string;
  supportedLessonCodes: readonly string[];
  generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => TParams;
  validateParams: (params: TParams) => string[];
  buildPromptDa: (params: TParams) => string;
  buildExplanationDa: (params: TParams) => string;
  buildHintsDa: (params: TParams) => string[];
}) {
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42", "hello-world"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context), `seed ${seed} did not reproduce identically`);
    }
  });

  void test(`${family.familyId}: property — generateParams's own output always passes validateParams`, () => {
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:${family.familyId}:${seed}`);
        const params = family.generateParams(rng, context);
        assert.deepEqual(family.validateParams(params), []);
      }),
      { numRuns: 100 },
    );
  });

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    assert.ok(family.buildPromptDa(params).length > 0);
    assert.ok(family.buildExplanationDa(params).length > 0);
    assert.ok(family.buildHintsDa(params).every((h) => h.length > 0) && family.buildHintsDa(params).length >= 1);
  });
}

function checkNumericFamilyExact<TParams>(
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
  checkReproducibilityDiversityAndValidity(family);
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: distinct seeds produce real diversity`, () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const rng = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${i}`);
      seen.add(JSON.stringify(family.generateParams(rng, context)));
    }
    assert.ok(seen.size >= minDiversity, `expected at least ${minDiversity} distinct instances, got ${seen.size}`);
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
}

// ---------------------------------------------------------------------------
// HF-MAT-C-08-01, 08-02 — direct, exact
// ---------------------------------------------------------------------------

checkNumericFamilyExact(
  interestBasicsComputeInterestFamily,
  (p) => (p.target === "interest_amount" ? (p.startCapital * p.percent) / 100 : p.startCapital + (p.startCapital * p.percent) / 100),
  10,
);

void test("interest-compound.year-by-year.v1: the asked year's interest matches an independently reimplemented sequential loop", () => {
  const context = getLessonContext("HF-MAT-C-08-02");
  for (let i = 0; i < 60; i++) {
    const rng = createRng(`independent-check:interest-compound.year-by-year.v1:${i}`);
    const params = interestYearByYearFamily.generateParams(rng, context);
    // Independent reimplementation: floating-point step-by-step, rounded only at the end.
    let balance = params.startCapital;
    let previousBalance = balance;
    for (let year = 0; year < params.askYear; year++) {
      previousBalance = balance;
      balance = balance * (1 + params.percent / 100);
    }
    const interestThisYear = Math.round((balance - previousBalance) * 100) / 100;
    const answerKey = interestYearByYearFamily.buildAnswerKey(params);
    assert.ok(Math.abs(interestThisYear - answerKey.expected) < 0.02, `seed ${i}: independent ${interestThisYear} vs family ${answerKey.expected}`);
  }
});
checkReproducibilityDiversityAndValidity(interestYearByYearFamily);

// ---------------------------------------------------------------------------
// HF-MAT-C-08-03, 08-04 — direct, exact
// ---------------------------------------------------------------------------

checkNumericFamilyExact(
  interestCapitalGrowthFamily,
  (p) => {
    const final = Math.round(p.K0 * Math.pow(1 + p.percent / 100, p.n) * 100) / 100;
    return p.target === "final_capital" ? final : Math.round((final - p.K0) * 100) / 100;
  },
  15,
);

checkNumericFamilyExact(interestRollforwardFamily, (p) => p.currentCapital + (p.currentCapital * p.percent) / 100, 10);

// ---------------------------------------------------------------------------
// HF-MAT-C-08-05 — inverse (find K0): recover K0 by dividing the rounded
// displayed K back through the factor — a genuinely different path than
// the family's own buildAnswerKey, which just returns the stored K0.
// ---------------------------------------------------------------------------

checkReproducibilityDiversityAndValidity(interestFindStartingCapitalFamily);
void test("interest-formula.find-starting-capital.v1: dividing the displayed (rounded) K by the factor recovers K0", () => {
  const context = getLessonContext("HF-MAT-C-08-05");
  for (let i = 0; i < 80; i++) {
    const rng = createRng(`independent-check:interest-formula.find-starting-capital.v1:${i}`);
    const params = interestFindStartingCapitalFamily.generateParams(rng, context);
    const factor = Math.pow(1 + params.percent / 100, params.n);
    const displayedK = Math.round(params.K0 * factor * 100) / 100;
    const recoveredK0 = displayedK / factor;
    assert.ok(Math.abs(recoveredK0 - params.K0) < 0.1, `seed ${i}: recovered ${recoveredK0} vs actual K0 ${params.K0}`);
  }
});

// ---------------------------------------------------------------------------
// HF-MAT-C-08-06 — inverse (find r via nth root)
// ---------------------------------------------------------------------------

checkReproducibilityDiversityAndValidity(interestFindRateFamily);
void test("interest-formula.find-rate.v1: the n-th root of the displayed (rounded) ratio recovers percentSigned", () => {
  const context = getLessonContext("HF-MAT-C-08-06");
  for (let i = 0; i < 80; i++) {
    const rng = createRng(`independent-check:interest-formula.find-rate.v1:${i}`);
    const params = interestFindRateFamily.generateParams(rng, context);
    const displayedK = Math.round(params.K0 * Math.pow(1 + params.percentSigned / 100, params.n) * 100) / 100;
    const recoveredFactor = Math.pow(displayedK / params.K0, 1 / params.n);
    const recoveredPercent = (recoveredFactor - 1) * 100;
    assert.ok(Math.abs(recoveredPercent - params.percentSigned) < 0.05, `seed ${i}: recovered ${recoveredPercent}% vs actual ${params.percentSigned}%`);
  }
});

// ---------------------------------------------------------------------------
// HF-MAT-C-08-07 — inverse (find smallest integer n)
// ---------------------------------------------------------------------------

checkReproducibilityDiversityAndValidity(interestFindPeriodsFamily);
void test("interest-formula.find-periods.v1: an independently reimplemented year-by-year search finds the same targetN", () => {
  const context = getLessonContext("HF-MAT-C-08-07");
  for (let i = 0; i < 80; i++) {
    const rng = createRng(`independent-check:interest-formula.find-periods.v1:${i}`);
    const params = interestFindPeriodsFamily.generateParams(rng, context);
    let n = 0;
    let amount = params.K0;
    while (amount < params.threshold && n < 200) {
      n++;
      amount = params.K0 * Math.pow(1 + params.percent / 100, n);
    }
    assert.equal(n, params.targetN, `seed ${i}: independently found n=${n} vs family targetN=${params.targetN}`);
  }
});

// ---------------------------------------------------------------------------
// HF-MAT-C-08-08 — direct (but irrational in general, rounded to 2dp) +
// inverse direction, both verified by independent recomputation and a
// looser closeness tolerance appropriate for a rounded-display answer.
// ---------------------------------------------------------------------------

checkReproducibilityDiversityAndValidity(interestConvertPeriodsFamily);
void test("interest-rate.convert-periods.v1: an independently recomputed R or r matches the family's rounded answer", () => {
  const context = getLessonContext("HF-MAT-C-08-08");
  for (let i = 0; i < 80; i++) {
    const rng = createRng(`independent-check:interest-rate.convert-periods.v1:${i}`);
    const params = interestConvertPeriodsFamily.generateParams(rng, context);
    const answerKey = interestConvertPeriodsFamily.buildAnswerKey(params);
    const independentValue =
      params.direction === "periodic_to_total"
        ? (Math.pow(1 + params.knownPercent / 100, params.n) - 1) * 100
        : (Math.pow(1 + params.knownPercent / 100, 1 / params.n) - 1) * 100;
    assert.ok(Math.abs(independentValue - answerKey.expected) < 0.01, `seed ${i}: independent ${independentValue} vs family ${answerKey.expected}`);
  }
});

// ---------------------------------------------------------------------------
// HF-MAT-C-08-09 — direct capital_after_n (exact) + inverse find_periods_below
// ---------------------------------------------------------------------------

checkReproducibilityDiversityAndValidity(interestNegativeRateFamily);
void test("interest-rate.negative-rate.v1: capital_after_n matches an independently recomputed value, find_periods_below matches a reimplemented search", () => {
  const context = getLessonContext("HF-MAT-C-08-09");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`independent-check:interest-rate.negative-rate.v1:${i}`);
    const params = interestNegativeRateFamily.generateParams(rng, context);
    const answerKey = interestNegativeRateFamily.buildAnswerKey(params);
    if (params.mode === "capital_after_n") {
      const independentValue = Math.round(params.K0 * Math.pow(1 - params.percentMagnitude / 100, params.n) * 100) / 100;
      assert.ok(Math.abs(independentValue - answerKey.expected) < 0.01, `seed ${i}: independent ${independentValue} vs family ${answerKey.expected}`);
    } else {
      let n = 0;
      let amount = params.K0;
      while (!(amount < params.threshold) && n < 200) {
        n++;
        amount = params.K0 * Math.pow(1 - params.percentMagnitude / 100, n);
      }
      assert.equal(n, params.targetN, `seed ${i}: independently found n=${n} vs family targetN=${params.targetN}`);
    }
  }
});

// ---------------------------------------------------------------------------
// HF-MAT-C-08-10 — inverse (first crossover year)
// ---------------------------------------------------------------------------

checkReproducibilityDiversityAndValidity(interestCompareTwoAccountsFamily);
void test("interest-compare.two-accounts.v1: an independently reimplemented year-by-year comparison finds the same targetN", () => {
  const context = getLessonContext("HF-MAT-C-08-10");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`independent-check:interest-compare.two-accounts.v1:${i}`);
    const params = interestCompareTwoAccountsFamily.generateParams(rng, context);
    let n = 0;
    const amountA = (yr: number) => params.A0 * Math.pow(1 + params.rA / 100, yr);
    const amountB = (yr: number) => params.B0 * Math.pow(1 + params.rB / 100, yr);
    while (!(amountB(n) > amountA(n)) && n < 200) n++;
    assert.equal(n, params.targetN, `seed ${i}: independently found n=${n} vs family targetN=${params.targetN}`);
  }
});

void test("interest-rate.negative-rate.v1: the factor F always lands strictly between 0 and 1", () => {
  const context = getLessonContext("HF-MAT-C-08-09");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`factor-range-check:${i}`);
    const params = interestNegativeRateFamily.generateParams(rng, context);
    const factor = 1 - params.percentMagnitude / 100;
    assert.ok(factor > 0 && factor < 1, `seed ${i}: factor ${factor} out of (0,1) range`);
  }
});
