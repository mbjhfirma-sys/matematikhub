import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { linearFunctionSlopeFromPointsFamily } from "../src/lib/exercise-generation/families/linear-function-slope";
import { linearFunctionInterceptFromPointFamily } from "../src/lib/exercise-generation/families/linear-function-intercept";
import { linearFunctionReadGraphFamily } from "../src/lib/exercise-generation/families/linear-function-read-graph";
import { linearFunctionRateOfChangeFamily } from "../src/lib/exercise-generation/families/linear-function-rate-of-change";
import { linearFunctionParallelLineFamily } from "../src/lib/exercise-generation/families/linear-function-parallel-line";
import { linearFunctionIntersectionPointFamily } from "../src/lib/exercise-generation/families/linear-function-intersection-point";
import { linearFunctionCompareModelsFamily } from "../src/lib/exercise-generation/families/linear-function-compare-models";
import { linearFunctionModelFromContextFamily } from "../src/lib/exercise-generation/families/linear-function-model-from-context";
import { linearFunctionMonotonicityFamily } from "../src/lib/exercise-generation/families/linear-function-monotonicity";
import { linearFunctionEquationFromSlopePointFamily } from "../src/lib/exercise-generation/families/linear-function-equation-from-slope-point";
import { linearFunctionTwoPointFormulaProofFamily } from "../src/lib/exercise-generation/families/linear-function-two-point-formula-proof";
import { verifyExpressionEquivalence } from "../src/lib/exercise-generation/quality/reference-checks";

/**
 * Batch D, chapter 10 ("Lineære funktioner") — first 3 families (slope
 * from two points, intercept from a point, reading a/b off a formula-
 * hidden graph). Same reproducibility/diversity/validity/independent-
 * answer-check harness this project's other numeric families already
 * use, plus one targeted test per new misconception hook and one
 * confirming the formula never leaks into the read-graph family's prompt
 * (the same "the graph IS the only source of the answer" guarantee
 * chapter 9's function-graph.read-value.v1 already proved).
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

checkFamily(linearFunctionSlopeFromPointsFamily, (p) => (p.y2 - p.y1) / (p.x2 - p.x1), 10);
checkFamily(linearFunctionInterceptFromPointFamily, (p) => p.y - p.a * p.x, 10);
checkFamily(
  linearFunctionReadGraphFamily,
  (p) => (p.asks === "intercept" ? p.b : p.a),
  10,
);

// "CONTINUED IMPLEMENTATION" directive — the 5 new DecimalField-answer
// families from this batch, same harness, each independentValue a fresh
// derivation rather than a restatement of buildAnswerKey's own logic.
checkFamily(linearFunctionRateOfChangeFamily, (p) => p.a * p.deltaX, 10);
checkFamily(linearFunctionParallelLineFamily, (p) => p.y - p.a * p.x, 10);
checkFamily(linearFunctionIntersectionPointFamily, (p) => (p.b2 - p.b1) / (p.a1 - p.a2), 10);
checkFamily(linearFunctionCompareModelsFamily, (p) => (p.b2 - p.b1) / (p.a1 - p.a2), 5);
checkFamily(linearFunctionModelFromContextFamily, (p) => (p.template === "forward" ? p.startFee + p.rate * p.x : (p.value - p.startFee) / p.rate), 10);

void test("linear-function.read-graph.v1: the prompt never states the forskrift — the graph is the only source of the answer", () => {
  const context = getLessonContext("HF-MAT-C-10-05");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`no-leak-check:${i}`);
    const params = linearFunctionReadGraphFamily.generateParams(rng, context);
    const prompt = linearFunctionReadGraphFamily.buildPromptDa(params);
    assert.doesNotMatch(prompt, /f\(x\)\s*=\s*-?\d/, `prompt leaked the forskrift: "${prompt}"`);
  }
});

void test("linear-function.read-graph.v1: both 'slope' and 'intercept' question variants actually occur", () => {
  const context = getLessonContext("HF-MAT-C-10-05");
  const seenAsks = new Set<string>();
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`variant-check:${i}`);
    seenAsks.add(linearFunctionReadGraphFamily.generateParams(rng, context).asks);
  }
  assert.deepEqual(seenAsks, new Set(["slope", "intercept"]));
});

void test("linear-function.slope-from-points.v1: the inverted-fraction misconception is named specifically, and only when it's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-10-02");
  let checkedARealCase = false;
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`misconception-check:${i}`);
    const params = linearFunctionSlopeFromPointsFamily.generateParams(rng, context);
    const dx = params.x2 - params.x1;
    const dy = params.y2 - params.y1;
    if (dy === 0 || dx / dy === params.a) continue;
    const feedback = linearFunctionSlopeFromPointsFamily.buildMisconceptionFeedbackDa?.(params, dx / dy);
    assert.ok(feedback && feedback.length > 0, `expected inverted-fraction feedback for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a genuine inverted-fraction case to test");
});

void test("linear-function.intercept-from-point.v1: the 'forgot to multiply by x' misconception is named specifically, and only when it's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-10-03");
  let checkedARealCase = false;
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`misconception-check:${i}`);
    const params = linearFunctionInterceptFromPointFamily.generateParams(rng, context);
    const forgotMultiply = params.y - params.a;
    if (forgotMultiply === params.b) continue;
    const feedback = linearFunctionInterceptFromPointFamily.buildMisconceptionFeedbackDa?.(params, forgotMultiply);
    assert.ok(feedback && feedback.length > 0, `expected forgot-to-multiply feedback for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a genuine forgot-to-multiply case to test");
});

// "CONTINUED IMPLEMENTATION" directive — targeted tests for the 4 new
// families whose answer kind (categorical/expression) doesn't fit the
// generic DecimalField checkFamily harness above.

void test("linear-function.classify-monotonicity.v1: the classification always matches an independently recomputed sign check", () => {
  const context = getLessonContext("HF-MAT-C-10-04");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`monotonicity-check:${i}`);
    const params = linearFunctionMonotonicityFamily.generateParams(rng, context);
    const expected = params.a > 0 ? "voksende" : params.a < 0 ? "aftagende" : "konstant";
    const outcome = gradeAnswerField(linearFunctionMonotonicityFamily.buildAnswerKey(params), expected);
    assert.ok(outcome.correct, `seed ${i}: a=${params.a} expected "${expected}" to grade correct`);
  }
});

void test("linear-function.classify-monotonicity.v1: the lesson's own named trap (positive a, negative b) occurs, and the digit-size-of-b misconception fires for it", () => {
  const context = getLessonContext("HF-MAT-C-10-04");
  let checkedARealCase = false;
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`monotonicity-trap-check:${i}`);
    const params = linearFunctionMonotonicityFamily.generateParams(rng, context);
    if (params.a <= 0 || params.b >= 0) continue;
    // a>0 means the real answer is "voksende"; a student who classified by b's sign instead would answer "aftagende".
    const feedback = linearFunctionMonotonicityFamily.buildMisconceptionFeedbackDa?.(params, "aftagende");
    assert.ok(feedback && feedback.length > 0, `expected the b-sign misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a>0 with b<0");
});

void test("linear-function.equation-from-slope-point.v1: the 'used y1 directly as b' misconception fires regardless of how the student formats the (wrong) expression", () => {
  const context = getLessonContext("HF-MAT-C-10-10");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`slope-point-misconception-check:${i}`);
    const params = linearFunctionEquationFromSlopePointFamily.generateParams(rng, context);
    if (params.y1 === params.b) continue;
    const term = params.a === 1 ? "x" : params.a === -1 ? "-x" : `${params.a}*x`;
    // Fully parenthesized and reordered — deliberately different RAW TEXT
    // from the family's own internal wrong-answer string, so this only
    // passes if the hook compares by symbolic value, not by string match
    // (the exact bug a prior version of this hook actually had).
    const studentText = `(${params.y1})+(${term})`;
    const feedback = linearFunctionEquationFromSlopePointFamily.buildMisconceptionFeedbackDa?.(params, studentText);
    assert.ok(feedback && feedback.length > 0, `expected the y1-as-b misconception for params ${JSON.stringify(params)}, student text "${studentText}"`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced y1 != b");
});

void test("linear-function.two-point-formula-proof.v1: the claimed factored expression is always symbolically equivalent to the direct (unsimplified) subtraction", () => {
  const context = getLessonContext("HF-MAT-C-10-07");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`proof-check:${i}`);
    const params = linearFunctionTwoPointFormulaProofFamily.generateParams(rng, context);
    const answerKey = linearFunctionTwoPointFormulaProofFamily.buildAnswerKey(params);
    const direct = `${params.x2}*a-(${params.x1}*a)`;
    assert.ok(verifyExpressionEquivalence(direct, answerKey.expected).ok, `seed ${i}: ${JSON.stringify(params)}`);
  }
});

void test("linear-function.two-point-formula-proof.v1: the 'dropped the ·a' misconception fires on the bare coefficient alone", () => {
  const context = getLessonContext("HF-MAT-C-10-07");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`proof-misconception-check:${i}`);
    const params = linearFunctionTwoPointFormulaProofFamily.generateParams(rng, context);
    const coefficient = params.x2 - params.x1;
    const feedback = linearFunctionTwoPointFormulaProofFamily.buildMisconceptionFeedbackDa?.(params, String(coefficient));
    assert.ok(feedback && feedback.length > 0, `expected the dropped-a misconception for params ${JSON.stringify(params)}`);
  }
});
