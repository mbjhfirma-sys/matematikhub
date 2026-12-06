import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField, evaluateNumericExpression } from "../src/lib/curriculum-pipeline/answer-kinds";
import { exponentialFunctionGrowthFactorFamily } from "../src/lib/exercise-generation/families/exponential-function-growth-factor";
import { exponentialFunctionMonotonicityFamily } from "../src/lib/exercise-generation/families/exponential-function-monotonicity";
import { exponentialFunctionEvaluateFamily } from "../src/lib/exercise-generation/families/exponential-function-evaluate";
import { exponentialFunctionTableFamily } from "../src/lib/exercise-generation/families/exponential-function-table";
import { exponentialFunctionGraphConstructFamily } from "../src/lib/exercise-generation/families/exponential-function-graph-construct";
import { exponentialFunctionFactorFromTwoPointsFamily } from "../src/lib/exercise-generation/families/exponential-function-factor-from-two-points";
import { exponentialFunctionInitialValueFamily } from "../src/lib/exercise-generation/families/exponential-function-initial-value";
import { exponentialFunctionEquationFromTwoPointsFamily } from "../src/lib/exercise-generation/families/exponential-function-equation-from-two-points";
import { exponentialFunctionGrowthOverIntervalFamily } from "../src/lib/exercise-generation/families/exponential-function-growth-over-interval";
import { exponentialFunctionDoublingConstantFamily } from "../src/lib/exercise-generation/families/exponential-function-doubling-constant";
import { exponentialFunctionHalvingConstantFamily } from "../src/lib/exercise-generation/families/exponential-function-halving-constant";
import { exponentialFunctionDoublingHalvingProofFamily } from "../src/lib/exercise-generation/families/exponential-function-doubling-halving-proof";
import { exponentialFunctionModelFromContextFamily } from "../src/lib/exercise-generation/families/exponential-function-model-from-context";

/**
 * Chapter 11 ("Eksponentielle funktioner") — all 13 new families. Same
 * reproducibility/diversity/validity/independent-answer-check harness
 * `chapter10-linear-functions.test.ts` already established for its own
 * `DecimalField` families (duplicated locally here, not imported — this
 * project's own existing convention: `exercise-generation-arithmetic.
 * test.ts` and `power-and-roots.test.ts` each already keep their own local
 * copy rather than sharing one), plus targeted tests for the 5 families
 * whose answer kind (categorical/expression/point) doesn't fit that
 * harness's `DecimalField`-only type, and for the misconception hooks the
 * manuscripts specifically call out.
 *
 * This is the unit-level regression net underneath the one-off
 * `verifyFamilyMathematics` runs already used this session to find and fix
 * the chapter's real math-verification bugs (bare `log`, un-braced
 * exponents, the domain-restricted doubling/halving-proof identity) —
 * those bugs are now also pinned here so `npm test` catches a regression
 * without needing a manual diagnostic script re-run.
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

// The 8 DecimalField families — independentValue is always a derivation
// genuinely distinct from buildAnswerKey's own formula where one exists
// (via Math.exp/Math.log instead of Math.pow, or via the family's own
// referenceCheck-style alternate route), never just a restatement.
checkFamily(exponentialFunctionGrowthFactorFamily, (p) => {
  const factor = 1 + p.percentSigned / 100;
  return p.direction === "rate_to_factor" ? factor : Math.round((factor - 1) * 100);
}, 10);
checkFamily(exponentialFunctionEvaluateFamily, (p) => Math.round(p.b * Math.exp(p.x * Math.log(1 + p.percentSigned / 100)) * 100) / 100, 10);
checkFamily(exponentialFunctionTableFamily, (p) => p.b * Math.pow(p.a, p.blankIndex), 10);
checkFamily(exponentialFunctionFactorFromTwoPointsFamily, (p) => Math.exp(Math.log(p.y2 / p.y1) / (p.x2 - p.x1)), 10);
checkFamily(exponentialFunctionInitialValueFamily, (p) => p.y1 / Math.pow(p.a, p.x1), 10);
checkFamily(exponentialFunctionGrowthOverIntervalFamily, (p) => Math.round((Math.pow(1 + p.percentSigned / 100, p.deltaX) - 1) * 100 * 100) / 100, 10);
checkFamily(
  exponentialFunctionDoublingConstantFamily,
  (p) => (p.template === "from-values" ? p.t2 : Math.round((Math.log(2) / Math.log(1 + p.percentSigned / 100)) * 100) / 100),
  10,
);
checkFamily(
  exponentialFunctionHalvingConstantFamily,
  (p) => (p.template === "from-values" ? p.thalf : Math.round((Math.log(0.5) / Math.log(1 + p.percentSigned / 100)) * 100) / 100),
  10,
);

// exponential-function.graph-construct.v1 — answer kind is `PointAnswerKey`
// (`@/lib/math/point`), a wholly separate grading path from
// `gradeAnswerField`'s `AnswerField` union, so it does not fit the
// `checkFamily` harness above. Checked directly instead.
void test("exponential-function.graph-construct.v1: targetY always matches an independently recomputed b*a^targetX", () => {
  const context = getLessonContext("HF-MAT-C-11-08");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`graph-construct-check:${i}`);
    const params = exponentialFunctionGraphConstructFamily.generateParams(rng, context);
    const recomputed = params.b * Math.pow(params.a, params.targetX);
    assert.ok(Math.abs(recomputed - params.targetY) < 1e-9, `seed ${i}: ${JSON.stringify(params)}`);
  }
});

// exponential-function.classify-monotonicity.v1 — CategoricalField, same
// pattern as linear-function.classify-monotonicity.v1's own test.
void test("exponential-function.classify-monotonicity.v1: the classification always matches an independently recomputed a-vs-1 comparison", () => {
  const context = getLessonContext("HF-MAT-C-11-04");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`monotonicity-check:${i}`);
    const params = exponentialFunctionMonotonicityFamily.generateParams(rng, context);
    const expected = params.a > 1 ? "voksende" : params.a < 1 ? "aftagende" : "konstant";
    const outcome = gradeAnswerField(exponentialFunctionMonotonicityFamily.buildAnswerKey(params), expected);
    assert.ok(outcome.correct, `seed ${i}: a=${params.a} expected "${expected}" to grade correct`);
  }
});

void test("exponential-function.classify-monotonicity.v1: the lesson's own named trap (a close to but still below 1) occurs, and is classified aftagende, not voksende", () => {
  const context = getLessonContext("HF-MAT-C-11-04");
  let checkedARealCase = false;
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`monotonicity-trap-check:${i}`);
    const params = exponentialFunctionMonotonicityFamily.generateParams(rng, context);
    if (!(params.a < 1 && params.a > 0.9)) continue;
    const feedback = exponentialFunctionMonotonicityFamily.buildMisconceptionFeedbackDa?.(params, "voksende");
    assert.ok(feedback && feedback.length > 0, `expected the close-to-1 misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced 0.9<a<1");
});

void test("exponential-function.growth-factor.v1: 'answered with r instead of a' misconception fires only for the rate_to_factor direction", () => {
  const context = getLessonContext("HF-MAT-C-11-02");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`growth-factor-misconception-check:${i}`);
    const params = exponentialFunctionGrowthFactorFamily.generateParams(rng, context);
    if (params.direction !== "rate_to_factor") continue;
    const r = params.percentSigned / 100;
    const feedback = exponentialFunctionGrowthFactorFamily.buildMisconceptionFeedbackDa?.(params, r);
    assert.ok(feedback && feedback.length > 0, `expected the r-instead-of-a misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no rate_to_factor seed found in this range");
});

void test("exponential-function.evaluate.v1: the 'b*a*x instead of b*a^x' misconception fires whenever that's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-11-06");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`evaluate-misconception-check:${i}`);
    const params = exponentialFunctionEvaluateFamily.generateParams(rng, context);
    const a = 1 + params.percentSigned / 100;
    const multipliedInstead = Math.round(params.b * a * params.x * 100) / 100;
    const correct = Math.round(params.b * Math.pow(a, params.x) * 100) / 100;
    if (multipliedInstead === correct) continue;
    const feedback = exponentialFunctionEvaluateFamily.buildMisconceptionFeedbackDa?.(params, multipliedInstead);
    assert.ok(feedback && feedback.length > 0, `expected the b*a*x misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a genuine b*a*x != b*a^x case");
});

void test("exponential-function.table-complete.v1: the 'linear difference instead of ratio' misconception fires whenever that's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-11-07");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`table-misconception-check:${i}`);
    const params = exponentialFunctionTableFamily.generateParams(rng, context);
    if (params.blankIndex === 0) continue;
    const cell0 = params.b;
    const cell1 = params.b * params.a;
    const constantDiff = cell1 - cell0;
    const correctCell = params.b * Math.pow(params.a, params.blankIndex);
    const prevCell = params.b * Math.pow(params.a, params.blankIndex - 1);
    const linearGuess = prevCell + constantDiff;
    if (linearGuess === correctCell) continue;
    const feedback = exponentialFunctionTableFamily.buildMisconceptionFeedbackDa?.(params, linearGuess);
    assert.ok(feedback && feedback.length > 0, `expected the linear-difference misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a genuine linear-guess != correct case");
});

void test("exponential-function.factor-from-two-points.v1: the 'samlede vækstfaktor instead of per-unit' misconception fires whenever that's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-11-09");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`factor-two-points-misconception-check:${i}`);
    const params = exponentialFunctionFactorFromTwoPointsFamily.generateParams(rng, context);
    const dx = params.x2 - params.x1;
    if (dx === 1) continue;
    const ratio = params.y2 / params.y1;
    if (ratio === params.a) continue;
    const feedback = exponentialFunctionFactorFromTwoPointsFamily.buildMisconceptionFeedbackDa?.(params, ratio);
    assert.ok(feedback && feedback.length > 0, `expected the samlede-vækstfaktor misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced dx != 1 with ratio != a");
});

void test("exponential-function.doubling-constant.v1 / halving-constant.v1: 'subtracted y-values instead of x-values' misconception fires whenever that's actually a different value", () => {
  const doublingContext = getLessonContext("HF-MAT-C-11-13");
  const halvingContext = getLessonContext("HF-MAT-C-11-16");
  let checkedDoubling = false;
  let checkedHalving = false;
  for (let i = 0; i < 100; i++) {
    const rngD = createRng(`doubling-misconception-check:${i}`);
    const paramsD = exponentialFunctionDoublingConstantFamily.generateParams(rngD, doublingContext);
    if (paramsD.template === "from-values" && paramsD.y0 !== paramsD.t2) {
      const feedback = exponentialFunctionDoublingConstantFamily.buildMisconceptionFeedbackDa?.(paramsD, paramsD.y0);
      assert.ok(feedback && feedback.length > 0, `expected the y-diff misconception for doubling params ${JSON.stringify(paramsD)}`);
      checkedDoubling = true;
    }
    const rngH = createRng(`halving-misconception-check:${i}`);
    const paramsH = exponentialFunctionHalvingConstantFamily.generateParams(rngH, halvingContext);
    if (paramsH.template === "from-values" && paramsH.y0 / 2 !== paramsH.thalf) {
      const feedback = exponentialFunctionHalvingConstantFamily.buildMisconceptionFeedbackDa?.(paramsH, paramsH.y0 / 2);
      assert.ok(feedback && feedback.length > 0, `expected the y-diff misconception for halving params ${JSON.stringify(paramsH)}`);
      checkedHalving = true;
    }
  }
  assert.ok(checkedDoubling, "no doubling-constant seed in this range produced a genuine y-diff != t2 case");
  assert.ok(checkedHalving, "no halving-constant seed in this range produced a genuine y-diff != thalf case");
});

// exponential-function.equation-from-two-points.v1 — ExpressionField.
void test("exponential-function.equation-from-two-points.v1: the claimed forskrift always reproduces both given points", () => {
  const context = getLessonContext("HF-MAT-C-11-11");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`equation-two-points-check:${i}`);
    const params = exponentialFunctionEquationFromTwoPointsFamily.generateParams(rng, context);
    const answerKey = exponentialFunctionEquationFromTwoPointsFamily.buildAnswerKey(params);
    const atX1 = evaluateNumericExpression(answerKey.expected.replace(/x/g, `{${params.x1}}`));
    const atX2 = evaluateNumericExpression(answerKey.expected.replace(/x/g, `{${params.x2}}`));
    assert.ok(atX1 !== null && Math.abs(atX1 - params.y1) < 1e-6 * Math.max(1, params.y1), `seed ${i}: x1 mismatch, ${JSON.stringify(params)}`);
    assert.ok(atX2 !== null && Math.abs(atX2 - params.y2) < 1e-6 * Math.max(1, params.y2), `seed ${i}: x2 mismatch, ${JSON.stringify(params)}`);
  }
});

// exponential-function.model-from-context.v1 — ExpressionField.
void test("exponential-function.model-from-context.v1: the claimed formula always matches the startValue at x=0 and the stated percentage change at x=1", () => {
  const context = getLessonContext("HF-MAT-C-11-20");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`model-from-context-check:${i}`);
    const params = exponentialFunctionModelFromContextFamily.generateParams(rng, context);
    const answerKey = exponentialFunctionModelFromContextFamily.buildAnswerKey(params);
    const atZero = evaluateNumericExpression(answerKey.expected.replace(/x/g, "{0}"));
    assert.ok(atZero !== null && Math.abs(atZero - params.startValue) < 1e-6, `seed ${i}: x=0 mismatch, ${JSON.stringify(params)}`);
    const atOne = evaluateNumericExpression(answerKey.expected.replace(/x/g, "{1}"));
    const expectedAtOne = params.template === "population" ? params.startValue * (1 + params.percent / 100) : params.startValue * (1 - params.percent / 100);
    assert.ok(atOne !== null && Math.abs(atOne - expectedAtOne) < 1e-6 * Math.max(1, expectedAtOne), `seed ${i}: x=1 mismatch, ${JSON.stringify(params)}`);
  }
});

// exponential-function.doubling-halving-proof.v1 — ExpressionField whose
// answer is a FIXED string ("b*a^x*a^t") regardless of params; the only
// thing worth testing is the identity itself, at CONCRETE positive-a
// samples (never the generic symbolic sampler — see this family's own
// referenceCheck doc comment for why negative a genuinely breaks the
// identity via complex branch cuts, unrelated to this family's own logic).
void test("exponential-function.doubling-halving-proof.v1: the claimed product always equals a^(x+t) at concrete positive-a sample points", () => {
  const answerKey = exponentialFunctionDoublingHalvingProofFamily.buildAnswerKey({ mode: "doubling" });
  const claimedRhs = answerKey.expected.replace(/^b\*/, "");
  const samples = [
    { a: 2, x: 1, t: 3 },
    { a: 1.5, x: -2, t: 4 },
    { a: 0.5, x: 3, t: -1 },
    { a: 3, x: 0, t: 2 },
  ];
  for (const { a, x, t } of samples) {
    const lhs = evaluateNumericExpression(`${a}^{${x + t}}`);
    const rhsExpr = claimedRhs.replace(/a/g, `${a}`).replace(/x/g, `{${x}}`).replace(/t/g, `{${t}}`);
    const rhs = evaluateNumericExpression(rhsExpr);
    assert.ok(lhs !== null && rhs !== null, `could not evaluate a=${a},x=${x},t=${t}`);
    assert.ok(Math.abs((lhs as number) - (rhs as number)) < 1e-9 * Math.max(1, Math.abs(lhs as number)), `a=${a},x=${x},t=${t}: lhs=${lhs} rhs=${rhs}`);
  }
});
