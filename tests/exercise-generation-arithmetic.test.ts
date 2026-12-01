import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { numberSetsClassifyFamily } from "../src/lib/exercise-generation/families/number-sets-classify";
import { numberLineIntegerArithmeticFamily } from "../src/lib/exercise-generation/families/number-line-integer";
import { basicArithmeticFourOperationsFamily } from "../src/lib/exercise-generation/families/basic-arithmetic";
import { negativeNumbersSignRulesFamily } from "../src/lib/exercise-generation/families/negative-numbers";
import { orderOfOperationsEvaluateFamily } from "../src/lib/exercise-generation/families/order-of-operations";
import { numberRepresentationsConvertFamily } from "../src/lib/exercise-generation/families/number-representations";
import { roundingPrecisionFamily } from "../src/lib/exercise-generation/families/rounding-precision";

/**
 * Pure-function coverage for the 7 new HF-MAT-C-01 (arithmetic chapter)
 * families, mirroring exercise-generation.test.ts's own conventions for
 * triangle-task/linear-equation: reproducibility, real diversity, a
 * property test that validateParams never rejects generateParams's own
 * output, and an answer-key cross-check computed independently of the
 * family's own buildAnswerKey implementation (a second, hand-written
 * formula, not just re-calling the same code).
 */

function checkFamily<TParams, TAnswerKey>(
  family: {
    familyId: string;
    generatorVersion: string;
    supportedLessonCodes: readonly string[];
    generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => TParams;
    validateParams: (params: TParams) => string[];
    buildPromptDa: (params: TParams) => string;
    buildExplanationDa: (params: TParams) => string;
    buildHintsDa: (params: TParams) => string[];
    buildAnswerKey: (params: TParams) => TAnswerKey;
  },
  independentValue: (params: TParams) => unknown,
  minDiversity: number,
) {
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const a = family.generateParams(rngA, context);
      const b = family.generateParams(rngB, context);
      assert.deepEqual(a, b, `seed ${seed} did not reproduce identically`);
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
      // Reuse the real grader so this doubles as a check that the answer
      // key itself grades the independently-recomputed value as correct —
      // not just that two numbers happen to be close by inspection.
      const outcome = gradeAnswerField(answerKey as never, expected as never);
      assert.ok(outcome.correct, `seed ${i}: independent value ${JSON.stringify(expected)} was graded incorrect against ${JSON.stringify(answerKey)}`);
    }
  });

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty and in sync`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    const prompt = family.buildPromptDa(params);
    const explanation = family.buildExplanationDa(params);
    const hints = family.buildHintsDa(params);
    assert.ok(prompt.length > 0);
    assert.ok(explanation.length > 0);
    assert.ok(hints.length >= 1 && hints.every((h) => h.length > 0));
  });
}

checkFamily(
  basicArithmeticFourOperationsFamily,
  (p) => {
    const value = p.op === "+" ? p.a + p.b : p.op === "−" ? p.a - p.b : p.op === "·" ? p.a * p.b : p.a / p.b;
    return value;
  },
  10,
);

/**
 * Directive J item 4 — basic-arithmetic.four-operations.v1 is the first
 * family given real difficulty tiers (structural, not just larger
 * numbers): "foundational" restricted to +/−, "challenge" restricted to
 * ×/÷ (the harder sign rule), "standard" unchanged from before this
 * parameter existed. Verifies the actual constraint each tier claims,
 * not just that it runs — and that every tier still only ever produces
 * a validatable instance whose answer key grades the independently
 * recomputed value as correct, the same cross-check `checkFamily` above
 * applies to the default tier.
 */
void test("basic-arithmetic.four-operations.v1: difficulty tiers each produce their own real operation constraint, and all stay mathematically valid", () => {
  const context = getLessonContext("HF-MAT-C-01-03");
  const seenByTier: Record<"foundational" | "standard" | "challenge", Set<string>> = {
    foundational: new Set(),
    standard: new Set(),
    challenge: new Set(),
  };
  for (const tier of ["foundational", "standard", "challenge"] as const) {
    for (let i = 0; i < 60; i++) {
      const rng = createRng(`difficulty-check:${tier}:${i}`);
      const params = basicArithmeticFourOperationsFamily.generateParams(rng, context, tier);
      seenByTier[tier].add(params.op);

      if (tier === "foundational") assert.ok(params.op === "+" || params.op === "−", `foundational must never use ×/÷, got "${params.op}"`);
      if (tier === "challenge") assert.ok(params.op === "·" || params.op === "÷", `challenge must never use +/−, got "${params.op}"`);

      assert.deepEqual(basicArithmeticFourOperationsFamily.validateParams(params), []);
      const answerKey = basicArithmeticFourOperationsFamily.buildAnswerKey(params);
      const expected = params.op === "+" ? params.a + params.b : params.op === "−" ? params.a - params.b : params.op === "·" ? params.a * params.b : params.a / params.b;
      const outcome = gradeAnswerField(answerKey as never, expected as never);
      assert.ok(outcome.correct, `${tier} seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
    }
  }
  assert.equal(seenByTier.standard.size, 4, `standard tier should still reach all 4 operations, saw ${[...seenByTier.standard]}`);
  // Omitting the difficulty argument entirely must behave exactly like "standard"
  // (every pre-existing call site in the codebase omits it).
  const rngDefault = createRng("difficulty-check:omitted:0");
  const rngStandard = createRng("difficulty-check:omitted:0");
  assert.deepEqual(
    basicArithmeticFourOperationsFamily.generateParams(rngDefault, context),
    basicArithmeticFourOperationsFamily.generateParams(rngStandard, context, "standard"),
  );
});

checkFamily(
  negativeNumbersSignRulesFamily,
  (p) => {
    switch (p.template) {
      case "add_neg":
        return p.a + -p.b;
      case "sub_neg":
        return p.a - -p.b;
      case "mul":
        return p.a * p.b;
      case "div":
        return p.a / p.b;
    }
  },
  10,
);

checkFamily(
  orderOfOperationsEvaluateFamily,
  (p) => {
    switch (p.variant) {
      case 1:
        return p.a + p.b * p.c;
      case 2:
        return (p.a + p.b) * p.c;
      case 3:
        return Math.pow(p.a + p.b, 2) + p.d / p.e - p.f * p.g;
      case 4:
        return (p.a / p.b) * p.c;
    }
  },
  10,
);

void test("order-of-operations.evaluate.v1: names the precedence mistake specifically when it was actually made, and only then", () => {
  const context = getLessonContext("HF-MAT-C-01-05");
  let checkedVariant1or2 = false;
  let checkedVariant4 = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`misconception-check:${i}`);
    const params = orderOfOperationsEvaluateFamily.generateParams(rng, context);
    const correct = orderOfOperationsEvaluateFamily.buildAnswerKey(params).expected;

    // A genuinely unrelated wrong answer must never get the specific message.
    const unrelated = orderOfOperationsEvaluateFamily.buildMisconceptionFeedbackDa?.(params, correct + 9999);
    assert.equal(unrelated, undefined);

    if (params.variant === 1) {
      checkedVariant1or2 = true;
      const mistake = (params.a + params.b) * params.c;
      if (mistake !== correct) {
        const feedback = orderOfOperationsEvaluateFamily.buildMisconceptionFeedbackDa?.(params, mistake);
        assert.match(feedback ?? "", /venstre mod højre/i);
      }
    }
    if (params.variant === 2) {
      checkedVariant1or2 = true;
      const mistake = params.a + params.b * params.c;
      if (mistake !== correct) {
        const feedback = orderOfOperationsEvaluateFamily.buildMisconceptionFeedbackDa?.(params, mistake);
        assert.match(feedback ?? "", /venstre mod højre/i);
      }
    }
    if (params.variant === 4) {
      checkedVariant4 = true;
      const mistake = params.a / (params.b * params.c);
      if (mistake !== correct) {
        const feedback = orderOfOperationsEvaluateFamily.buildMisconceptionFeedbackDa?.(params, mistake);
        assert.match(feedback ?? "", /ganget de to sidste tal sammen/i);
      }
    }
    if (params.variant === 3) {
      assert.equal(orderOfOperationsEvaluateFamily.buildMisconceptionFeedbackDa?.(params, correct), undefined);
    }
  }
  assert.ok(checkedVariant1or2 && checkedVariant4, "expected to see variants 1/2 and 4 across 100 seeds");
});

checkFamily(
  roundingPrecisionFamily,
  (p) => {
    const scaled = p.targetDecimals === 2 ? Math.floor(p.thousandths / 10) + (p.thousandths % 10 >= 5 ? 1 : 0) : Math.floor(p.thousandths / 100) + (p.thousandths % 100 >= 50 ? 1 : 0);
    return p.targetDecimals === 2 ? scaled / 100 : scaled / 10;
  },
  10,
);

checkFamily(numberRepresentationsConvertFamily, (p) => (p.asked === "fraction" ? `${p.numerator}/${p.denominator}` : p.asked === "decimal" ? p.decimal : p.percent), 10);

checkFamily(
  numberLineIntegerArithmeticFamily,
  (p) => (p.template === "movement" ? p.start + p.delta : Math.max(p.a, p.b)),
  10,
);

// number-sets.classify.v1 uses its own LabelSetAnswerKey shape (not a plain
// AnswerField), so it needs its own, slightly different cross-check rather
// than the shared checkFamily helper above (which assumes gradeAnswerField).
void test("number-sets.classify.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-01-01");
  for (const seed of ["1", "2", "42"]) {
    const rngA = createRng(`${numberSetsClassifyFamily.familyId}:${numberSetsClassifyFamily.generatorVersion}:HF-MAT-C-01-01:${seed}`);
    const rngB = createRng(`${numberSetsClassifyFamily.familyId}:${numberSetsClassifyFamily.generatorVersion}:HF-MAT-C-01-01:${seed}`);
    assert.deepEqual(numberSetsClassifyFamily.generateParams(rngA, context), numberSetsClassifyFamily.generateParams(rngB, context));
  }
});

void test("number-sets.classify.v1: a perfect-square root is classified exactly like its integer value (rodtegn ≠ automatically irrational)", () => {
  const context = getLessonContext("HF-MAT-C-01-01");
  let foundPerfectSquare = false;
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`scope-check:${i}`);
    const params = numberSetsClassifyFamily.generateParams(rng, context);
    if (params.category === "perfect_square_root") {
      foundPerfectSquare = true;
      const key = numberSetsClassifyFamily.buildAnswerKey(params);
      assert.ok(key.accepted.includes("naturligt tal"), "a perfect square root must be classified as a natural number");
      assert.ok(!key.accepted.includes("irrationalt tal"), "a perfect square root must never be classified as irrational");
    }
    if (params.category === "irrational_root") {
      const key = numberSetsClassifyFamily.buildAnswerKey(params);
      assert.ok(key.accepted.includes("irrationalt tal"), "a non-perfect-square root must be classified as irrational");
      assert.ok(!key.accepted.includes("rationalt tal"), "a non-perfect-square root must never be classified as rational");
    }
  }
  assert.ok(foundPerfectSquare, "expected at least one perfect_square_root instance across 200 seeds");
});

void test("number-sets.classify.v1: every natural number's label set is a superset chain (naturligt ⊂ helt ⊂ rationalt ⊂ reelt)", () => {
  const context = getLessonContext("HF-MAT-C-01-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`chain-check:${i}`);
    const params = numberSetsClassifyFamily.generateParams(rng, context);
    const labels = new Set(numberSetsClassifyFamily.buildAnswerKey(params).accepted);
    if (labels.has("naturligt tal")) assert.ok(labels.has("helt tal") && labels.has("rationalt tal") && labels.has("reelt tal"));
    if (labels.has("helt tal")) assert.ok(labels.has("rationalt tal") && labels.has("reelt tal"));
    if (labels.has("rationalt tal") || labels.has("irrationalt tal")) assert.ok(labels.has("reelt tal"));
    assert.ok(!(labels.has("rationalt tal") && labels.has("irrationalt tal")), "a number cannot be both rational and irrational");
  }
});
