import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { powerMeaningEvaluateFamily, formatExpandedForm } from "../src/lib/exercise-generation/families/power-meaning";
import { powerRulesSimplifyFamily } from "../src/lib/exercise-generation/families/power-rules";
import { powerExponentsZeroNegativeFamily } from "../src/lib/exercise-generation/families/power-exponents";
import { rootMeaningSquareRootFamily, rootMeaningNthRootFamily } from "../src/lib/exercise-generation/families/root-meaning";
import { powerEquationsIsolateRootFamily } from "../src/lib/exercise-generation/families/power-equations";
import { scientificNotationConvertFamily } from "../src/lib/exercise-generation/families/scientific-notation";

/**
 * Pure-function coverage for the 7 HF-MAT-C-03 (powers and roots)
 * families. Mirrors exercise-generation-arithmetic.test.ts's own
 * `checkFamily` helper — every one of these 7 families' answer keys is a
 * plain `AnswerField` (decimal, rational, or unordered_set of decimals),
 * so the same generic `gradeAnswerField` cross-check applies to all of
 * them, unlike chapter 02's fraction families.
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
    for (let i = 0; i < 50; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const expected = independentValue(params);
      const outcome = gradeAnswerField(answerKey as never, expected as never);
      assert.ok(outcome.correct, `seed ${i}: independent value ${JSON.stringify(expected)} was graded incorrect against ${JSON.stringify(answerKey)}`);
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

checkFamily(
  powerMeaningEvaluateFamily,
  (p) => {
    const positivePower = Math.pow(p.magnitude, p.exponent);
    if (p.sign === "positive") return positivePower;
    if (p.sign === "bare") return -positivePower;
    return Math.pow(-p.magnitude, p.exponent);
  },
  10,
);

void test("power-meaning.evaluate.v1: a 'bare' minus is never inside the base (result is always <= 0)", () => {
  const context = getLessonContext("HF-MAT-C-03-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`bare-sign-check:${i}`);
    const params = powerMeaningEvaluateFamily.generateParams(rng, context);
    if (params.sign === "bare") {
      const key = powerMeaningEvaluateFamily.buildAnswerKey(params);
      assert.ok(key.expected <= 0, `bare-sign instance ${JSON.stringify(params)} produced a positive result`);
    }
  }
});

void test("power-meaning.evaluate.v1: a 'parenthesized' negative base with an odd exponent is negative, even an exponent is positive", () => {
  const context = getLessonContext("HF-MAT-C-03-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`parenthesized-sign-check:${i}`);
    const params = powerMeaningEvaluateFamily.generateParams(rng, context);
    if (params.sign === "parenthesized") {
      const key = powerMeaningEvaluateFamily.buildAnswerKey(params);
      const expectedSign = params.exponent % 2 === 0 ? 1 : -1;
      assert.equal(Math.sign(key.expected), expectedSign, `parenthesized instance ${JSON.stringify(params)}`);
    }
  }
});

void test("formatExpandedForm: the minus sign's placement matches which sign variant is shown, for all three", () => {
  assert.equal(formatExpandedForm({ magnitude: 5, exponent: 3, sign: "positive" }), "5 · 5 · 5");
  assert.equal(formatExpandedForm({ magnitude: 5, exponent: 3, sign: "bare" }), "-(5 · 5 · 5)");
  assert.equal(formatExpandedForm({ magnitude: 5, exponent: 3, sign: "parenthesized" }), "(-5) · (-5) · (-5)");
});

void test("formatExpandedForm: evaluating the expansion as a plain arithmetic string always reproduces the family's own answer key", () => {
  const context = getLessonContext("HF-MAT-C-03-01");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`expanded-form-matches-answer:${i}`);
    const params = powerMeaningEvaluateFamily.generateParams(rng, context);
    const key = powerMeaningEvaluateFamily.buildAnswerKey(params);
    const expanded = formatExpandedForm(params);
    const recomputed = new Function(`return ${expanded.replace(/·/g, "*")}`)() as number; // test-only: evaluating the exact displayed expansion string is the point of this check
    assert.equal(recomputed, key.expected, `expansion "${expanded}" does not evaluate to the answer key for ${JSON.stringify(params)}`);
  }
});

checkFamily(
  powerRulesSimplifyFamily,
  (p) => {
    switch (p.variant) {
      case 1:
        return Math.pow(p.a, p.m + p.n);
      case 2:
        return Math.pow(p.a, p.m - p.n);
      case 3:
        return Math.pow(p.a, p.m * p.n);
      case 4:
        return Math.pow(p.a * p.b, p.n);
      case 5:
        return Math.pow(p.a / p.b, p.n);
    }
  },
  10,
);

checkFamily(
  powerExponentsZeroNegativeFamily,
  (p) => (p.exponent === 0 ? 1 : 1 / Math.pow(p.base, Math.abs(p.exponent))),
  10,
);

void test("power-exponents.zero-negative.v1: a negative base to an odd negative exponent is a negative value", () => {
  const context = getLessonContext("HF-MAT-C-03-03");
  let foundCase = false;
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`negative-base-odd-exp-check:${i}`);
    const params = powerExponentsZeroNegativeFamily.generateParams(rng, context);
    if (params.base < 0 && params.exponent % 2 !== 0 && params.exponent !== 0) {
      foundCase = true;
      const key = powerExponentsZeroNegativeFamily.buildAnswerKey(params);
      assert.ok(key.numerator < 0, `expected a negative value for ${JSON.stringify(params)}`);
    }
  }
  assert.ok(foundCase, "expected at least one negative-base/odd-negative-exponent instance across 150 seeds");
});

void test("power-exponents.zero-negative.v1: the explanation's own derivation ends at the exact same value as the answer key (fixed this pass: was a stated rule, now the manuscript's own descending pattern)", () => {
  const context = getLessonContext("HF-MAT-C-03-03");
  for (let i = 0; i < 60; i++) {
    const rng = createRng(`explanation-matches-answer:${i}`);
    const params = powerExponentsZeroNegativeFamily.generateParams(rng, context);
    const key = powerExponentsZeroNegativeFamily.buildAnswerKey(params);
    const explanation = powerExponentsZeroNegativeFamily.buildExplanationDa(params);
    const match = explanation.match(/=\s*(-?\d+)(?:\/(\d+))?\.$/);
    if (!match) throw new Error(`could not find a final stated value in explanation: "${explanation}"`);
    const statedNumerator = Number(match[1]);
    const statedDenominator = match[2] ? Number(match[2]) : 1;
    assert.equal(statedNumerator * key.denominator, key.numerator * statedDenominator, `explanation "${explanation}" states a value inconsistent with answer key ${JSON.stringify(key)} for ${JSON.stringify(params)}`);
  }
});

checkFamily(rootMeaningSquareRootFamily, (p) => Math.sqrt(p.radicand), 10);

void test("root-meaning.square-root.v1: the radicand is always a perfect square", () => {
  const context = getLessonContext("HF-MAT-C-03-04");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`perfect-square-check:${i}`);
    const params = rootMeaningSquareRootFamily.generateParams(rng, context);
    assert.ok(Number.isInteger(Math.sqrt(params.radicand)));
  }
});

checkFamily(rootMeaningNthRootFamily, (p) => p.result, 8);

void test("root-meaning.nth-root.v1: a 4th-root result is never negative; a cube-root result may be", () => {
  const context = getLessonContext("HF-MAT-C-03-05");
  let foundNegativeCube = false;
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`order-sign-check:${i}`);
    const params = rootMeaningNthRootFamily.generateParams(rng, context);
    if (params.order === 4) assert.ok(params.result >= 2);
    if (params.order === 3 && params.result < 0) foundNegativeCube = true;
  }
  assert.ok(foundNegativeCube, "expected at least one negative cube-root instance across 150 seeds");
});

checkFamily(
  powerEquationsIsolateRootFamily,
  (p) => (p.order === 3 ? p.root : [p.root, -p.root]),
  8,
);

void test("power-equations.isolate-root.v1: order 2 always yields an UnorderedSetField of exactly two decimals (±root); order 3 a plain decimal", () => {
  const context = getLessonContext("HF-MAT-C-03-06");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`shape-check:${i}`);
    const params = powerEquationsIsolateRootFamily.generateParams(rng, context);
    const key = powerEquationsIsolateRootFamily.buildAnswerKey(params);
    if (params.order === 2) {
      assert.equal(key.kind, "unordered_set");
      if (key.kind === "unordered_set") assert.equal(key.expected.length, 2);
    } else {
      assert.equal(key.kind, "decimal");
    }
  }
});

void test("power-equations.isolate-root.v1: isolating the power always divides evenly (no fractional intermediate k)", () => {
  const context = getLessonContext("HF-MAT-C-03-06");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`isolation-check:${i}`);
    const params = powerEquationsIsolateRootFamily.generateParams(rng, context);
    const rhs = params.coefficient * Math.pow(params.root, params.order) + params.constant;
    const k = (rhs - params.constant) / params.coefficient;
    assert.ok(Number.isInteger(k));
    assert.equal(Math.pow(params.root, params.order), k);
  }
});

checkFamily(scientificNotationConvertFamily, (p) => p.coefficient * Math.pow(10, p.exponent), 10);

void test("scientific-notation.convert.v1: never generates a trivial exponent-0 instance", () => {
  const context = getLessonContext("HF-MAT-C-03-07");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`nonzero-exponent-check:${i}`);
    const params = scientificNotationConvertFamily.generateParams(rng, context);
    assert.notEqual(params.exponent, 0);
    assert.ok(params.coefficient >= 1 && params.coefficient < 10);
  }
});
