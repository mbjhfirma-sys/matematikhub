import { test } from "node:test";
import assert from "node:assert/strict";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { illustrationKeyForFamily } from "../src/lib/exercise-generation/misconception";
import { powerMeaningEvaluateFamily } from "../src/lib/exercise-generation/families/power-meaning";
import { fractionMultiplicationFamily, fractionDivisionFamily } from "../src/lib/exercise-generation/families/fraction-arithmetic";
import { percentageBasicsConvertFamily } from "../src/lib/exercise-generation/families/percentage-basics";
import { percentageGrowthRateFamily, percentageGrowthFactorFamily } from "../src/lib/exercise-generation/families/percentage-rate";
import { percentageApplyFactorFamily, percentageFindRateFamily, percentageRepeatedFamily } from "../src/lib/exercise-generation/families/percentage-change";
import { percentagePointsFamily } from "../src/lib/exercise-generation/families/percentage-points";
import { percentageCalculateShareFamily, percentageCalculateFindOriginalFamily } from "../src/lib/exercise-generation/families/percentage-calculate";
import { interestCapitalGrowthFamily, interestFindStartingCapitalFamily, interestFindRateFamily } from "../src/lib/exercise-generation/families/interest-formula";
import { interestYearByYearFamily } from "../src/lib/exercise-generation/families/interest-basics";
import { numberLineIntegerArithmeticFamily } from "../src/lib/exercise-generation/families/number-line-integer";

/**
 * Directive E item 2 — coverage for the 16 new `buildMisconceptionFeedbackDa`
 * hooks added this pass (going from 4/65 to 20/65 families), plus the 3
 * new illustration allowlist entries for the interest-formula families.
 * Every hook's wrong-value formula is recomputed here independently of
 * the family's own internal helper functions, run across many generated
 * seeds, and checked to (a) fire on the exact mistake and (b) never fire
 * on the real correct answer — matching this project's existing test
 * discipline for misconception hooks.
 */

const SEEDS = 150;

function seeds(prefix: string, n = SEEDS): string[] {
  return Array.from({ length: n }, (_, i) => `${prefix}:${i}`);
}

void test("power-meaning.evaluate.v1: fires on base*exponent for sign 'positive', never on the correct answer, never for other signs", () => {
  const context = getLessonContext(powerMeaningEvaluateFamily.supportedLessonCodes[0]);
  let sawPositive = 0;
  for (const seedStr of seeds("power-meaning")) {
    const rng = createRng(seedStr);
    const params = powerMeaningEvaluateFamily.generateParams(rng, context);
    const correct = powerMeaningEvaluateFamily.buildAnswerKey(params).expected;
    const multiplied = params.magnitude * params.exponent;
    if (params.sign !== "positive") {
      assert.equal(powerMeaningEvaluateFamily.buildMisconceptionFeedbackDa?.(params, multiplied), undefined);
      continue;
    }
    if (multiplied === correct) continue; // genuinely indistinguishable for this instance (e.g. 2^2)
    sawPositive++;
    const feedback = powerMeaningEvaluateFamily.buildMisconceptionFeedbackDa?.(params, multiplied);
    assert.ok(feedback, `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(powerMeaningEvaluateFamily.buildMisconceptionFeedbackDa?.(params, correct), undefined);
  }
  assert.ok(sawPositive > 10);
});

void test("fraction-arithmetic.multiplication.v1: fires on the addition-style (common-denominator) mistake when denominators differ", () => {
  const context = getLessonContext(fractionMultiplicationFamily.supportedLessonCodes[0]);
  let sawDifferentDenominator = 0;
  for (const seedStr of seeds("fraction-mult")) {
    const rng = createRng(seedStr);
    const params = fractionMultiplicationFamily.generateParams(rng, context);
    if (params.aD === params.bD) continue;
    sawDifferentDenominator++;
    const wrong = `${params.aN * params.bD + params.bN * params.aD}/${params.aD * params.bD}`;
    assert.ok(fractionMultiplicationFamily.buildMisconceptionFeedbackDa?.(params, wrong));
    const correctKey = fractionMultiplicationFamily.buildAnswerKey(params);
    assert.equal(fractionMultiplicationFamily.buildMisconceptionFeedbackDa?.(params, `${correctKey.numerator}/${correctKey.denominator}`), undefined);
  }
  assert.ok(sawDifferentDenominator > 10);
});

void test("fraction-arithmetic.division.v1: fires on the 'forgot to flip' (multiply straight across) mistake", () => {
  const context = getLessonContext(fractionDivisionFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("fraction-div")) {
    const rng = createRng(seedStr);
    const params = fractionDivisionFamily.generateParams(rng, context);
    const wrong = `${params.aN * params.bN}/${params.aD * params.bD}`;
    assert.ok(fractionDivisionFamily.buildMisconceptionFeedbackDa?.(params, wrong), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = fractionDivisionFamily.buildAnswerKey(params);
    assert.equal(fractionDivisionFamily.buildMisconceptionFeedbackDa?.(params, `${correctKey.numerator}/${correctKey.denominator}`), undefined);
  }
});

void test("percentage-basics.convert.v1: fires on the off-by-factor-of-10 mistake, in both directions", () => {
  const context = getLessonContext(percentageBasicsConvertFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("pct-basics")) {
    const rng = createRng(seedStr);
    const params = percentageBasicsConvertFamily.generateParams(rng, context);
    const offByTen = params.percentWhole / 10;
    const feedback = percentageBasicsConvertFamily.buildMisconceptionFeedbackDa?.(params, offByTen);
    assert.ok(feedback, `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = percentageBasicsConvertFamily.buildAnswerKey(params);
    assert.equal(percentageBasicsConvertFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("percentage-rate.growth-rate.v1: fires on 'forgot to divide by 100' (percent_to_rate) and 'used raw percent' (rate_to_change)", () => {
  const context = getLessonContext(percentageGrowthRateFamily.supportedLessonCodes[0]);
  const sawEachDirection = { percent_to_rate: 0, rate_to_change: 0 };
  for (const seedStr of seeds("pct-growth-rate")) {
    const rng = createRng(seedStr);
    const params = percentageGrowthRateFamily.generateParams(rng, context);
    if (params.direction === "percent_to_rate") {
      if (params.percentSigned === 0) continue;
      sawEachDirection.percent_to_rate++;
      assert.ok(percentageGrowthRateFamily.buildMisconceptionFeedbackDa?.(params, params.percentSigned));
    } else {
      sawEachDirection.rate_to_change++;
      const wrong = params.percentSigned * params.baseAmount;
      assert.ok(percentageGrowthRateFamily.buildMisconceptionFeedbackDa?.(params, wrong));
    }
    const correctKey = percentageGrowthRateFamily.buildAnswerKey(params);
    assert.equal(percentageGrowthRateFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
  assert.ok(sawEachDirection.percent_to_rate > 5 && sawEachDirection.rate_to_change > 5);
});

void test("percentage-rate.growth-factor.v1: fires on 'forgot +1' (rate_to_factor) and 'factor*100 misread as percent' (factor_to_rate)", () => {
  const context = getLessonContext(percentageGrowthFactorFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("pct-growth-factor")) {
    const rng = createRng(seedStr);
    const params = percentageGrowthFactorFamily.generateParams(rng, context);
    const r = params.percentSigned / 100;
    if (params.direction === "rate_to_factor") {
      assert.ok(percentageGrowthFactorFamily.buildMisconceptionFeedbackDa?.(params, r), `expected a hit for ${JSON.stringify(params)}`);
    } else {
      const misread = (1 + r) * 100;
      assert.ok(percentageGrowthFactorFamily.buildMisconceptionFeedbackDa?.(params, misread), `expected a hit for ${JSON.stringify(params)}`);
    }
    const correctKey = percentageGrowthFactorFamily.buildAnswerKey(params);
    assert.equal(percentageGrowthFactorFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("percentage-change.apply-factor.v1: fires on 'computed the change, not the new total' (B·r instead of B·F)", () => {
  const context = getLessonContext(percentageApplyFactorFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("pct-apply-factor")) {
    const rng = createRng(seedStr);
    const params = percentageApplyFactorFamily.generateParams(rng, context);
    if (params.percentSigned === 0) continue;
    const changeOnly = (params.baseAmount * params.percentSigned) / 100;
    assert.ok(percentageApplyFactorFamily.buildMisconceptionFeedbackDa?.(params, changeOnly), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = percentageApplyFactorFamily.buildAnswerKey(params);
    assert.equal(percentageApplyFactorFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("percentage-change.find-rate.v1: fires on 'divided by the after-value instead of the before-value'", () => {
  const context = getLessonContext(percentageFindRateFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("pct-find-rate")) {
    const rng = createRng(seedStr);
    const params = percentageFindRateFamily.generateParams(rng, context);
    const after = (params.before * (100 + params.percentSigned)) / 100;
    const wrongPercent = ((after - params.before) * 100) / after;
    const wrong = params.answerUnit === "rate" ? wrongPercent / 100 : wrongPercent;
    assert.ok(percentageFindRateFamily.buildMisconceptionFeedbackDa?.(params, wrong), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = percentageFindRateFamily.buildAnswerKey(params);
    assert.equal(percentageFindRateFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("percentage-change.repeated.v1: fires on the naive-sum mistake (adding the two step percentages directly)", () => {
  const context = getLessonContext(percentageRepeatedFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("pct-repeated")) {
    const rng = createRng(seedStr);
    const params = percentageRepeatedFamily.generateParams(rng, context);
    const naiveSum = params.percent1 + params.percent2;
    assert.ok(percentageRepeatedFamily.buildMisconceptionFeedbackDa?.(params, naiveSum), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = percentageRepeatedFamily.buildAnswerKey(params);
    assert.equal(percentageRepeatedFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("percentage-points.vs-relative.v1: fires when the OTHER quantity (points vs. relative) is given instead of the one asked for", () => {
  const context = getLessonContext(percentagePointsFamily.supportedLessonCodes[0]);
  let checked = 0;
  for (const seedStr of seeds("pct-points")) {
    const rng = createRng(seedStr);
    const params = percentagePointsFamily.generateParams(rng, context);
    const toPercent = (params.fromPercent * params.ratio.numerator) / params.ratio.denominator;
    const pointsChange = toPercent - params.fromPercent;
    const relativeChange = params.ratio.relativePercent;
    if (pointsChange === relativeChange) continue;
    checked++;
    const otherValue = params.direction === "points" ? relativeChange : pointsChange;
    assert.ok(percentagePointsFamily.buildMisconceptionFeedbackDa?.(params, otherValue), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = percentagePointsFamily.buildAnswerKey(params);
    assert.equal(percentagePointsFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
  assert.ok(checked > 100);
});

void test("percentage-calculate.share.v1: fires on the swapped part/whole mistake", () => {
  const context = getLessonContext(percentageCalculateShareFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("pct-share")) {
    const rng = createRng(seedStr);
    const params = percentageCalculateShareFamily.generateParams(rng, context);
    if (params.part === params.whole) continue;
    const swapped = (params.whole / params.part) * 100;
    assert.ok(percentageCalculateShareFamily.buildMisconceptionFeedbackDa?.(params, swapped), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = percentageCalculateShareFamily.buildAnswerKey(params);
    assert.equal(percentageCalculateShareFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("percentage-calculate.find-original.v1: fires on 'applied the percentage to the new value' instead of solving backward", () => {
  const context = getLessonContext(percentageCalculateFindOriginalFamily.supportedLessonCodes[0]);
  let checked = 0;
  for (const seedStr of seeds("pct-find-original")) {
    const rng = createRng(seedStr);
    const params = percentageCalculateFindOriginalFamily.generateParams(rng, context);
    const resultAmount = params.resultNumerator / 100;
    const appliedToNewValue =
      params.scenario === "discount" ? resultAmount + (params.percent * resultAmount) / 100 : resultAmount - (params.percent * resultAmount) / 100;
    if (appliedToNewValue === params.original) continue;
    checked++;
    assert.ok(percentageCalculateFindOriginalFamily.buildMisconceptionFeedbackDa?.(params, appliedToNewValue), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = percentageCalculateFindOriginalFamily.buildAnswerKey(params);
    assert.equal(percentageCalculateFindOriginalFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
  assert.ok(checked > 100);
});

function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

void test("interest-formula.capital-growth.v1: fires on 'simpel rente' (K0*(1+r*n)) for n >= 2, never for n = 1", () => {
  const context = getLessonContext(interestCapitalGrowthFamily.supportedLessonCodes[0]);
  let sawMultiPeriod = 0;
  for (const seedStr of seeds("interest-capital-growth")) {
    const rng = createRng(seedStr);
    const params = interestCapitalGrowthFamily.generateParams(rng, context);
    const r = params.percent / 100;
    const simpleGained = roundToOere(params.K0 * r * params.n);
    const simpleFinal = roundToOere(params.K0 + simpleGained);
    const simpleValue = params.target === "final_capital" ? simpleFinal : simpleGained;
    if (params.n === 1) {
      assert.equal(interestCapitalGrowthFamily.buildMisconceptionFeedbackDa?.(params, simpleValue), undefined);
      continue;
    }
    sawMultiPeriod++;
    assert.ok(interestCapitalGrowthFamily.buildMisconceptionFeedbackDa?.(params, simpleValue), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = interestCapitalGrowthFamily.buildAnswerKey(params);
    assert.equal(interestCapitalGrowthFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
  assert.ok(sawMultiPeriod > 100);
});

void test("interest-formula.find-starting-capital.v1: fires on dividing by (1+r·n) instead of (1+r)^n, for n >= 2", () => {
  const context = getLessonContext(interestFindStartingCapitalFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("interest-find-k0")) {
    const rng = createRng(seedStr);
    const params = interestFindStartingCapitalFamily.generateParams(rng, context);
    const K = roundToOere(params.K0 * Math.pow(1 + params.percent / 100, params.n));
    const simpleK0 = K / (1 + (params.percent / 100) * params.n);
    if (params.n === 1) {
      assert.equal(interestFindStartingCapitalFamily.buildMisconceptionFeedbackDa?.(params, simpleK0), undefined);
      continue;
    }
    assert.ok(interestFindStartingCapitalFamily.buildMisconceptionFeedbackDa?.(params, simpleK0), `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(interestFindStartingCapitalFamily.buildMisconceptionFeedbackDa?.(params, params.K0), undefined);
  }
});

void test("interest-formula.find-rate.v1: fires on spreading the total growth evenly over n terminer, for n >= 2", () => {
  const context = getLessonContext(interestFindRateFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("interest-find-rate")) {
    const rng = createRng(seedStr);
    const params = interestFindRateFamily.generateParams(rng, context);
    const K = roundToOere(params.K0 * Math.pow(1 + params.percentSigned / 100, params.n));
    const simpleRate = (K / params.K0 - 1) / params.n;
    const simpleValue = params.answerUnit === "rate" ? simpleRate : simpleRate * 100;
    if (params.n === 1) {
      assert.equal(interestFindRateFamily.buildMisconceptionFeedbackDa?.(params, simpleValue), undefined);
      continue;
    }
    assert.ok(interestFindRateFamily.buildMisconceptionFeedbackDa?.(params, simpleValue), `expected a hit for ${JSON.stringify(params)}`);
    const correctKey = interestFindRateFamily.buildAnswerKey(params);
    assert.equal(interestFindRateFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("interest-compound.year-by-year.v1: fires on 'same interest every year' (percent of the ORIGINAL startCapital)", () => {
  const context = getLessonContext(interestYearByYearFamily.supportedLessonCodes[0]);
  for (const seedStr of seeds("interest-year-by-year")) {
    const rng = createRng(seedStr);
    const params = interestYearByYearFamily.generateParams(rng, context);
    const sameEveryYear = (params.startCapital * params.percent) / 100;
    const correctKey = interestYearByYearFamily.buildAnswerKey(params);
    if (sameEveryYear === correctKey.expected) continue;
    assert.ok(interestYearByYearFamily.buildMisconceptionFeedbackDa?.(params, sameEveryYear), `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(interestYearByYearFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  }
});

void test("illustrationKeyForFamily: the three new interest-formula illustration allowlist entries", () => {
  assert.equal(illustrationKeyForFamily("interest-formula.capital-growth.v1"), "interest-formula.capital-growth.v1");
  assert.equal(illustrationKeyForFamily("interest-formula.find-starting-capital.v1"), "interest-formula.find-starting-capital.v1");
  assert.equal(illustrationKeyForFamily("interest-formula.find-rate.v1"), "interest-formula.find-rate.v1");
  assert.equal(illustrationKeyForFamily("interest-formula.one-step-rollforward.v1"), null);
});

void test("number-line.integer-arithmetic.v1: 'movement' fires on the flipped-direction mistake, never on the correct answer", () => {
  const context = getLessonContext(numberLineIntegerArithmeticFamily.supportedLessonCodes[0]);
  let sawMovement = 0;
  for (const seedStr of seeds("number-line-movement")) {
    const rng = createRng(seedStr);
    const params = numberLineIntegerArithmeticFamily.generateParams(rng, context);
    if (params.template !== "movement") continue;
    sawMovement++;
    const flipped = params.start - params.delta;
    const correct = params.start + params.delta;
    if (flipped === correct) continue; // delta === 0 is excluded by generation, but stay honest if it were ever reachable
    assert.ok(numberLineIntegerArithmeticFamily.buildMisconceptionFeedbackDa?.(params, flipped), `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(numberLineIntegerArithmeticFamily.buildMisconceptionFeedbackDa?.(params, correct), undefined);
  }
  assert.ok(sawMovement > 0, "expected at least one 'movement' instance across all seeds");
});

void test("number-line.integer-arithmetic.v1: 'compare' fires on choosing the larger-digit (wrong) number, never on the correct answer", () => {
  const context = getLessonContext(numberLineIntegerArithmeticFamily.supportedLessonCodes[0]);
  let sawCompare = 0;
  for (const seedStr of seeds("number-line-compare")) {
    const rng = createRng(seedStr);
    const params = numberLineIntegerArithmeticFamily.generateParams(rng, context);
    if (params.template !== "compare") continue;
    sawCompare++;
    const correct = Math.max(params.a, params.b);
    const byDigitSize = Math.abs(params.a) > Math.abs(params.b) ? params.a : params.b;
    if (byDigitSize === correct) continue; // the larger-digit number happens to already be the correct one for this instance
    assert.ok(numberLineIntegerArithmeticFamily.buildMisconceptionFeedbackDa?.(params, byDigitSize), `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(numberLineIntegerArithmeticFamily.buildMisconceptionFeedbackDa?.(params, correct), undefined);
  }
  assert.ok(sawCompare > 0, "expected at least one 'compare' instance across all seeds");
});

void test("illustrationKeyForFamily: number-line.integer-arithmetic.v1 is in the allowlist", () => {
  assert.equal(illustrationKeyForFamily("number-line.integer-arithmetic.v1"), "number-line.integer-arithmetic.v1");
});
