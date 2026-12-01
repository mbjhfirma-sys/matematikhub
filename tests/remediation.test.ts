import { test } from "node:test";
import assert from "node:assert/strict";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { classifyMisconception, illustrationKeyForFamily } from "../src/lib/exercise-generation/misconception";
import { fractionAdditionFamily, fractionSubtractionFamily } from "../src/lib/exercise-generation/families/fraction-arithmetic";
import { percentageCalculateOfQuantityFamily } from "../src/lib/exercise-generation/families/percentage-calculate";

/**
 * Coverage for the intelligent-feedback-engine's deterministic half
 * (master prompt §1): misconception classification confidence, the
 * illustration dispatch allowlist, and the new `buildMisconceptionFeedbackDa`
 * hooks added to the three vertical-slice families (fraction addition/
 * subtraction, percentage-of-quantity). Each hook's expected-mistake value
 * is recomputed here independently of the family's own code, matching the
 * project's existing test discipline.
 */

void test("classifyMisconception: a specific hook result is reported with confidence 'specific', verbatim", () => {
  const result = classifyMisconception("du har gjort X", "generic reason");
  assert.equal(result.confidence, "specific");
  assert.equal(result.label, "du har gjort X");
});

void test("classifyMisconception: no specific signal falls back to the generic grader reason, confidence 'uncertain'", () => {
  const result = classifyMisconception(undefined, "generic reason");
  assert.equal(result.confidence, "uncertain");
  assert.equal(result.label, "generic reason");
});

void test("classifyMisconception: no specific signal AND no generic reason still returns a non-empty uncertain label", () => {
  const result = classifyMisconception(undefined, undefined);
  assert.equal(result.confidence, "uncertain");
  assert.ok(result.label.length > 0);
});

void test("illustrationKeyForFamily: known vertical-slice families return their own id; unknown families return null", () => {
  assert.equal(illustrationKeyForFamily("fraction-arithmetic.addition.v1"), "fraction-arithmetic.addition.v1");
  assert.equal(illustrationKeyForFamily("fraction-arithmetic.subtraction.v1"), "fraction-arithmetic.subtraction.v1");
  assert.equal(illustrationKeyForFamily("linear-equation.two-step.v1"), "linear-equation.two-step.v1");
  assert.equal(illustrationKeyForFamily("percentage-calculate.of-quantity.v1"), "percentage-calculate.of-quantity.v1");
  assert.equal(illustrationKeyForFamily("basic-arithmetic.four-operations.v1"), null);
});

void test("fraction-arithmetic.addition.v1: buildMisconceptionFeedbackDa fires on the 'add straight across' mistake when denominators differ", () => {
  const context = getLessonContext(fractionAdditionFamily.supportedLessonCodes[0]);
  let sawDifferentDenominatorCase = false;
  for (let seed = 0; seed < 200; seed++) {
    const rng = createRng(`remediation-test-add:${seed}`);
    const params = fractionAdditionFamily.generateParams(rng, context);
    if (params.aD === params.bD) continue; // the mistake doesn't exist when denominators already match
    sawDifferentDenominatorCase = true;

    const acrossSumWrong = `${params.aN + params.bN}/${params.aD + params.bD}`;
    const feedback = fractionAdditionFamily.buildMisconceptionFeedbackDa?.(params, acrossSumWrong);
    assert.ok(feedback, `expected a misconception hit for seed ${seed}, params ${JSON.stringify(params)}`);
    assert.match(feedback!, /fællesnævner/i);

    // The actually-correct answer must never trigger this hook.
    const correctKey = fractionAdditionFamily.buildAnswerKey(params);
    const correctFeedback = fractionAdditionFamily.buildMisconceptionFeedbackDa?.(params, `${correctKey.numerator}/${correctKey.denominator}`);
    assert.equal(correctFeedback, undefined);
  }
  assert.ok(sawDifferentDenominatorCase, "test seeds never produced a different-denominator instance — widen the seed range");
});

void test("fraction-arithmetic.addition.v1: buildMisconceptionFeedbackDa never fires when denominators already match", () => {
  const context = getLessonContext(fractionAdditionFamily.supportedLessonCodes[0]);
  let sawSameDenominatorCase = false;
  for (let seed = 0; seed < 200; seed++) {
    const rng = createRng(`remediation-test-add-same:${seed}`);
    const params = fractionAdditionFamily.generateParams(rng, context);
    if (params.aD !== params.bD) continue;
    sawSameDenominatorCase = true;
    // Adding straight across IS the correct method here, so it must never be flagged as a misconception.
    const acrossSum = `${params.aN + params.bN}/${params.aD + params.bD}`;
    assert.equal(fractionAdditionFamily.buildMisconceptionFeedbackDa?.(params, acrossSum), undefined);
  }
  assert.ok(sawSameDenominatorCase, "test seeds never produced a same-denominator instance — widen the seed range");
});

void test("fraction-arithmetic.subtraction.v1: buildMisconceptionFeedbackDa fires on 'subtract straight across' only when denominators differ", () => {
  const context = getLessonContext(fractionSubtractionFamily.supportedLessonCodes[0]);
  for (let seed = 0; seed < 200; seed++) {
    const rng = createRng(`remediation-test-sub:${seed}`);
    const params = fractionSubtractionFamily.generateParams(rng, context);
    if (params.aD === params.bD || params.aD - params.bD <= 0) continue; // needs a positive resulting denominator to be a parseable student input
    const acrossDiffWrong = `${params.aN - params.bN}/${params.aD - params.bD}`;
    const feedback = fractionSubtractionFamily.buildMisconceptionFeedbackDa?.(params, acrossDiffWrong);
    assert.ok(feedback, `expected a misconception hit for seed ${seed}, params ${JSON.stringify(params)}`);
  }
});

void test("percentage-calculate.of-quantity.v1: buildMisconceptionFeedbackDa detects 'forgot to divide by 100'", () => {
  const context = getLessonContext(percentageCalculateOfQuantityFamily.supportedLessonCodes[0]);
  let checked = 0;
  for (let seed = 0; seed < 100; seed++) {
    const rng = createRng(`remediation-test-pct-100:${seed}`);
    const params = percentageCalculateOfQuantityFamily.generateParams(rng, context);
    const forgotToDivide = params.percent * params.baseAmount;
    const feedback = percentageCalculateOfQuantityFamily.buildMisconceptionFeedbackDa?.(params, forgotToDivide);
    assert.ok(feedback, `expected a misconception hit for seed ${seed}`);
    assert.match(feedback!, /100/);
    checked++;
  }
  assert.ok(checked > 50);
});

void test("percentage-calculate.of-quantity.v1: buildMisconceptionFeedbackDa detects 'divided by 10 instead of 100'", () => {
  const context = getLessonContext(percentageCalculateOfQuantityFamily.supportedLessonCodes[0]);
  for (let seed = 0; seed < 100; seed++) {
    const rng = createRng(`remediation-test-pct-10:${seed}`);
    const params = percentageCalculateOfQuantityFamily.generateParams(rng, context);
    const dividedByTen = (params.percent * params.baseAmount) / 10;
    const feedback = percentageCalculateOfQuantityFamily.buildMisconceptionFeedbackDa?.(params, dividedByTen);
    assert.ok(feedback, `expected a misconception hit for seed ${seed}`);
    assert.match(feedback!, /10/);
  }
});

void test("percentage-calculate.of-quantity.v1: buildMisconceptionFeedbackDa returns undefined for the correct answer and for an unrelated wrong answer", () => {
  const context = getLessonContext(percentageCalculateOfQuantityFamily.supportedLessonCodes[0]);
  const rng = createRng("remediation-test-pct-undefined");
  const params = percentageCalculateOfQuantityFamily.generateParams(rng, context);
  const correctKey = percentageCalculateOfQuantityFamily.buildAnswerKey(params);
  assert.equal(percentageCalculateOfQuantityFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected), undefined);
  assert.equal(percentageCalculateOfQuantityFamily.buildMisconceptionFeedbackDa?.(params, correctKey.expected + 999999), undefined);
});
