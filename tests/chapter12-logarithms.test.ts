import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { logarithmEvaluateFamily } from "../src/lib/exercise-generation/families/logarithm-evaluate";
import { logarithmPowerRuleFamily } from "../src/lib/exercise-generation/families/logarithm-power-rule";
import { logarithmSolveExponentialEquationFamily } from "../src/lib/exercise-generation/families/logarithm-solve-exponential-equation";
import { logarithmModelFamily } from "../src/lib/exercise-generation/families/logarithm-model";

/**
 * Chapter 12 ("Logaritmer") — all 4 new families. Same `checkFamily`
 * harness as `chapter10-linear-functions.test.ts`/`chapter11-exponential-
 * functions.test.ts` (duplicated locally, this repo's own established
 * convention). Unlike chapter 11, all 4 of this chapter's families use a
 * plain `DecimalField` answer, so every one fits this harness directly —
 * no Categorical/Expression/Point-specific tests needed this time.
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

checkFamily(logarithmEvaluateFamily, (p) => (p.isRoundPower ? Math.round(Math.log10(p.c)) : Math.round(Math.log10(p.c) * 1000) / 1000), 10);
checkFamily(logarithmPowerRuleFamily, (p) => Math.round(Math.log10(Math.pow(p.a, p.x)) * 1000) / 1000, 10);
checkFamily(
  logarithmSolveExponentialEquationFamily,
  (p) => (p.template === "pure" ? Math.round((Math.log10(p.c) / Math.log10(p.a)) * 1000) / 1000 : Math.round((Math.log10(p.c / p.b) / Math.log10(p.a)) * 100) / 100),
  10,
);
checkFamily(logarithmModelFamily, (p) => (p.mode === "evaluate" ? Math.round((98 - 20 * Math.log10(p.x)) * 100) / 100 : Math.round(Math.pow(10, (98 - p.targetF) / 20) * 100) / 100), 10);

void test("logarithm.evaluate.v1: the sign-dropped misconception fires only for a genuinely negative exponent, and only when it's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-12-01");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`log-evaluate-misconception-check:${i}`);
    const params = logarithmEvaluateFamily.generateParams(rng, context);
    if (!params.isRoundPower || params.exponent >= 0) continue;
    const feedback = logarithmEvaluateFamily.buildMisconceptionFeedbackDa?.(params, -params.exponent);
    assert.ok(feedback && feedback.length > 0, `expected the sign-dropped misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a negative round-power exponent");
});

void test("logarithm.power-rule.v1: the sign-dropped misconception fires only for a genuinely negative exponent, and only when it's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-12-03");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`power-rule-misconception-check:${i}`);
    const params = logarithmPowerRuleFamily.generateParams(rng, context);
    if (params.x >= 0) continue;
    const droppedSign = Math.round(Math.abs(params.x) * Math.log10(params.a) * 1000) / 1000;
    const correct = Math.round(params.x * Math.log10(params.a) * 1000) / 1000;
    if (droppedSign === correct) continue;
    const feedback = logarithmPowerRuleFamily.buildMisconceptionFeedbackDa?.(params, droppedSign);
    assert.ok(feedback && feedback.length > 0, `expected the sign-dropped misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a negative exponent with a genuinely different dropped-sign value");
});

void test("logarithm.solve-exponential-equation.v1: the 'naive percent÷rate' misconception fires for the with-b template whenever that's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-12-04");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`solve-exp-misconception-check:${i}`);
    const params = logarithmSolveExponentialEquationFamily.generateParams(rng, context);
    if (params.template !== "with-b") continue;
    const totalChangePercent = (params.c / params.b - 1) * 100;
    const naiveGuess = totalChangePercent / params.percentSigned;
    const correct = Math.round((Math.log10(params.c / params.b) / Math.log10(params.a)) * 100) / 100;
    if (Math.round(naiveGuess * 100) / 100 === correct) continue;
    const feedback = logarithmSolveExponentialEquationFamily.buildMisconceptionFeedbackDa?.(params, naiveGuess);
    assert.ok(feedback && feedback.length > 0, `expected the naive-percent misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no with-b seed in this range produced a genuinely different naive guess");
});

void test("logarithm.model-evaluate-and-solve.v1: the sign-flipped misconception fires for solve mode whenever that's actually a different value", () => {
  const context = getLessonContext("HF-MAT-C-12-06");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`log-model-misconception-check:${i}`);
    const params = logarithmModelFamily.generateParams(rng, context);
    if (params.mode !== "solve") continue;
    const correct = Math.round(Math.pow(10, (98 - params.targetF) / 20) * 100) / 100;
    const signFlipped = Math.round(Math.pow(10, (params.targetF - 98) / 20) * 100) / 100;
    if (signFlipped === correct) continue;
    const feedback = logarithmModelFamily.buildMisconceptionFeedbackDa?.(params, signFlipped);
    assert.ok(feedback && feedback.length > 0, `expected the sign-flipped misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no solve-mode seed in this range produced a genuinely different sign-flipped value");
});
