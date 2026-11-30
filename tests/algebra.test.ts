import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { algebraVariableMeaningFamily, algebraIdentifyTermsFamily, algebraSubstituteValueFamily } from "../src/lib/exercise-generation/families/algebra-basics";
import { algebraCombineLikeTermsFamily } from "../src/lib/exercise-generation/families/algebra-reduce";
import { algebraDistributeFamily, algebraNegativeSignFamily, algebraBinomialProductFamily } from "../src/lib/exercise-generation/families/algebra-expand";
import { formatPolynomial, formatSignedTerm } from "../src/lib/exercise-generation/families/algebra-format";

/**
 * Coverage for the 7 HF-MAT-C-04 (algebra) families. The three numeric
 * ones (variable-meaning, identify-terms, substitute-value) reuse the
 * same `checkFamily` pattern as every other chapter. The four
 * `ExpressionField` ones (combine-like-terms, distribute, negative-sign,
 * binomial-product) are independently verified by feeding the compute-
 * engine grader an UNREDUCED/UNEXPANDED expression built straight from
 * the raw params (e.g. the literal "(x+2)*(x+3)" product, never
 * expanded) — if the symbolic grader accepts it against the family's own
 * claimed reduced answer, the reduction is mathematically correct,
 * independent of this codebase's own `formatPolynomial`/`formatSignedTerm`
 * formatting code.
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
      const outcome = gradeAnswerField(answerKey, independentValue(params));
      assert.ok(outcome.correct, `seed ${i}: independent value was graded incorrect against ${JSON.stringify(answerKey)}`);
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

checkNumericFamily(algebraVariableMeaningFamily, (p) => p.a * p.x + p.b, 8);
checkNumericFamily(
  algebraIdentifyTermsFamily,
  (p) => {
    if (p.question === "coefficient_x") return p.linearCoefficient;
    if (p.question === "constant_term") return p.constant;
    return p.quadraticCoefficient !== null ? 3 : 2;
  },
  15,
);
checkNumericFamily(algebraSubstituteValueFamily, (p) => p.quadraticCoefficient * p.x * p.x + p.linearCoefficient * p.x + p.constant, 15);

// ---------------------------------------------------------------------------
// The four ExpressionField families — independent verification via an
// unreduced/unexpanded expression string, judged by the SAME compute-engine
// equivalence check a real student's submission would go through.
// ---------------------------------------------------------------------------

function checkExpressionFamily<TParams>(
  family: {
    familyId: string;
    generatorVersion: string;
    supportedLessonCodes: readonly string[];
    generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => TParams;
    validateParams: (params: TParams) => string[];
    buildPromptDa: (params: TParams) => string;
    buildExplanationDa: (params: TParams) => string;
    buildHintsDa: (params: TParams) => string[];
    buildAnswerKey: (params: TParams) => { kind: "expression"; expected: string };
  },
  independentUnreducedExpression: (params: TParams) => string,
  minDiversity: number,
  runs = 30,
) {
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context), `seed ${seed} did not reproduce identically`);
    }
  });

  void test(`${family.familyId}: distinct seeds produce real diversity`, () => {
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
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
      { numRuns: 150 },
    );
  });

  void test(`${family.familyId}: the claimed reduced/expanded answer is symbolically equivalent to the raw unreduced expression`, () => {
    for (let i = 0; i < runs; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const independentExpr = independentUnreducedExpression(params);
      const outcome = gradeAnswerField(answerKey, independentExpr);
      assert.ok(outcome.correct, `seed ${i}: "${independentExpr}" was graded incorrect against expected "${answerKey.expected}"`);
    }
  });

  void test(`${family.familyId}: a wrong expression is rejected`, () => {
    const rng = createRng(`wrong-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    const answerKey = family.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, `${answerKey.expected}+999`);
    assert.equal(outcome.correct, false);
  });

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    assert.ok(family.buildPromptDa(params).length > 0);
    assert.ok(family.buildExplanationDa(params).length > 0);
    assert.ok(family.buildHintsDa(params).every((h) => h.length > 0) && family.buildHintsDa(params).length >= 1);
  });
}

checkExpressionFamily(
  algebraCombineLikeTermsFamily,
  (p) => {
    const quadraticPart = p.quadraticA !== null && p.quadraticB !== null ? `${p.quadraticA}x^2+${p.quadraticB}x^2+` : "";
    return `${quadraticPart}${p.linearA}x+${p.linearB}x+(${p.constantA})+(${p.constantB})`;
  },
  10,
);

checkExpressionFamily(algebraDistributeFamily, (p) => `${p.factor}*(${p.b}*x+(${p.c}))`, 10);

checkExpressionFamily(algebraNegativeSignFamily, (p) => `${p.leadingCoefficient}*x-(${p.innerCoefficient}*x+(${p.innerConstant}))`, 10);

checkExpressionFamily(algebraBinomialProductFamily, (p) => `(x+(${p.q}))*(x+(${p.s}))`, 10);

void test("algebra-basics.combine-like-terms.v1: never generates an instance that reduces to 0", () => {
  const context = getLessonContext("HF-MAT-C-04-03");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`nonzero-check:${i}`);
    const params = algebraCombineLikeTermsFamily.generateParams(rng, context);
    assert.notEqual(algebraCombineLikeTermsFamily.buildAnswerKey(params).expected, "0");
  }
});

void test("algebra-format: formatPolynomial omits zero terms and never produces a leading '+'", () => {
  assert.equal(formatPolynomial(0, 0, 0), "0");
  assert.equal(formatPolynomial(0, 5, 0), "5x");
  assert.equal(formatPolynomial(0, 0, -3), "−3");
  assert.equal(formatPolynomial(1, -6, 4), "x^2−6x+4");
  assert.equal(formatPolynomial(-1, 0, 4), "−x^2+4");
});

void test("algebra-format: formatSignedTerm", () => {
  assert.equal(formatSignedTerm(0), "");
  assert.equal(formatSignedTerm(5), "+5");
  assert.equal(formatSignedTerm(-5), "−5");
});
