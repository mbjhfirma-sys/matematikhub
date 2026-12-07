import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { combinatoricsFactorialFamily } from "../src/lib/exercise-generation/families/combinatorics-factorial";
import { combinatoricsCountingPrinciplesFamily } from "../src/lib/exercise-generation/families/combinatorics-counting-principles";
import { combinatoricsPermutationVsCombinationFamily } from "../src/lib/exercise-generation/families/combinatorics-permutation-vs-combination";
import { combinatoricsCombinationFormulaFamily } from "../src/lib/exercise-generation/families/combinatorics-combination-formula";
import { combinatoricsPascalsTriangleFamily } from "../src/lib/exercise-generation/families/combinatorics-pascals-triangle";
import { combinatoricsMixedWordProblemsFamily } from "../src/lib/exercise-generation/families/combinatorics-mixed-word-problems";

/**
 * Chapter 21 (Kombinatorik) — all 6 new families. All are pure
 * `DecimalField` (every quantity here is a plain integer count), but 3 of
 * them have union-typed params keyed on `askFor` (counting-principles,
 * permutation-vs-combination, mixed-word-problems), so dedicated
 * per-family tests are used throughout rather than the shared
 * `checkFamily` harness other chapters use for single-shape params —
 * same precedent as chapter 20's own dedicated-tests file.
 */

function independentFactorial(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function independentCombinations(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  return independentFactorial(n) / (independentFactorial(r) * independentFactorial(n - r));
}

function independentPermutations(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  return independentFactorial(n) / independentFactorial(n - r);
}

// combinatorics.factorial.v1
void test("combinatorics.factorial.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-21-06");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`combinatorics.factorial.v1:combinatorics-factorial-v1:HF-MAT-C-21-06:${seed}`);
    const rngB = createRng(`combinatorics.factorial.v1:combinatorics-factorial-v1:HF-MAT-C-21-06:${seed}`);
    assert.deepEqual(combinatoricsFactorialFamily.generateParams(rngA, context), combinatoricsFactorialFamily.generateParams(rngB, context));
  }
});

void test("combinatorics.factorial.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-21-06");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:factorial:${seed}`);
      const params = combinatoricsFactorialFamily.generateParams(rng, context);
      assert.deepEqual(combinatoricsFactorialFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("combinatorics.factorial.v1: answer key matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-21-06");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`factorial-check:${i}`);
    const params = combinatoricsFactorialFamily.generateParams(rng, context);
    const answerKey = combinatoricsFactorialFamily.buildAnswerKey(params);
    const expected = independentFactorial(params.n);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// combinatorics.counting-principles.v1
void test("combinatorics.counting-principles.v1: same seed reproduces an identical generated instance, per lesson", () => {
  for (const code of ["HF-MAT-C-21-03", "HF-MAT-C-21-04", "HF-MAT-C-21-05"]) {
    const context = getLessonContext(code);
    for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
      const rngA = createRng(`combinatorics.counting-principles.v1:combinatorics-counting-principles-v1:${code}:${seed}`);
      const rngB = createRng(`combinatorics.counting-principles.v1:combinatorics-counting-principles-v1:${code}:${seed}`);
      assert.deepEqual(combinatoricsCountingPrinciplesFamily.generateParams(rngA, context), combinatoricsCountingPrinciplesFamily.generateParams(rngB, context));
    }
  }
});

void test("combinatorics.counting-principles.v1: property — generateParams's own output always passes validateParams, per lesson", () => {
  for (const code of ["HF-MAT-C-21-03", "HF-MAT-C-21-04", "HF-MAT-C-21-05"]) {
    const context = getLessonContext(code);
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:counting-principles:${code}:${seed}`);
        const params = combinatoricsCountingPrinciplesFamily.generateParams(rng, context);
        assert.deepEqual(combinatoricsCountingPrinciplesFamily.validateParams(params), []);
      }),
      { numRuns: 100 },
    );
  }
});

void test("combinatorics.counting-principles.v1: each lesson is forced to its own askFor, and answers match an independent recomputation", () => {
  const expectedAskForByLesson: Record<string, string> = {
    "HF-MAT-C-21-03": "addition",
    "HF-MAT-C-21-04": "multiplication",
    "HF-MAT-C-21-05": "combined",
  };
  for (const code of ["HF-MAT-C-21-03", "HF-MAT-C-21-04", "HF-MAT-C-21-05"]) {
    const context = getLessonContext(code);
    for (let i = 0; i < 50; i++) {
      const rng = createRng(`counting-principles-check:${code}:${i}`);
      const params = combinatoricsCountingPrinciplesFamily.generateParams(rng, context);
      assert.equal(params.askFor, expectedAskForByLesson[code]);
      const answerKey = combinatoricsCountingPrinciplesFamily.buildAnswerKey(params);
      let expected: number;
      if (params.askFor === "addition") expected = params.groupSizes.reduce((s, g) => s + g, 0);
      else if (params.askFor === "multiplication") expected = params.stepCounts.reduce((p, s) => p * s, 1);
      else expected = params.branches.reduce((s, [a, b]) => s + a * b, 0);
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `${code} seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
    }
  }
});

// combinatorics.permutation-vs-combination.v1
void test("combinatorics.permutation-vs-combination.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-21-07");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`combinatorics.permutation-vs-combination.v1:combinatorics-permutation-vs-combination-v1:HF-MAT-C-21-07:${seed}`);
    const rngB = createRng(`combinatorics.permutation-vs-combination.v1:combinatorics-permutation-vs-combination-v1:HF-MAT-C-21-07:${seed}`);
    assert.deepEqual(combinatoricsPermutationVsCombinationFamily.generateParams(rngA, context), combinatoricsPermutationVsCombinationFamily.generateParams(rngB, context));
  }
});

void test("combinatorics.permutation-vs-combination.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-21-07");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:permutation-vs-combination:${seed}`);
      const params = combinatoricsPermutationVsCombinationFamily.generateParams(rng, context);
      assert.deepEqual(combinatoricsPermutationVsCombinationFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("combinatorics.permutation-vs-combination.v1: both askFor branches appear, and the ordered count is always r! times the combination count for the same n,r", () => {
  const context = getLessonContext("HF-MAT-C-21-07");
  const seenAskFor = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`permutation-vs-combination-check:${i}`);
    const params = combinatoricsPermutationVsCombinationFamily.generateParams(rng, context);
    seenAskFor.add(params.askFor);
    const answerKey = combinatoricsPermutationVsCombinationFamily.buildAnswerKey(params);
    const expected = params.askFor === "ordnet" ? independentPermutations(params.n, params.r) : independentCombinations(params.n, params.r);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.deepEqual(seenAskFor, new Set(["ordnet", "kombination"]));
});

// combinatorics.combination-formula.v1
void test("combinatorics.combination-formula.v1: same seed reproduces an identical generated instance, per lesson", () => {
  for (const code of ["HF-MAT-C-21-08", "HF-MAT-C-21-09"]) {
    const context = getLessonContext(code);
    for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
      const rngA = createRng(`combinatorics.combination-formula.v1:combinatorics-combination-formula-v1:${code}:${seed}`);
      const rngB = createRng(`combinatorics.combination-formula.v1:combinatorics-combination-formula-v1:${code}:${seed}`);
      assert.deepEqual(combinatoricsCombinationFormulaFamily.generateParams(rngA, context), combinatoricsCombinationFormulaFamily.generateParams(rngB, context));
    }
  }
});

void test("combinatorics.combination-formula.v1: property — generateParams's own output always passes validateParams, per lesson", () => {
  for (const code of ["HF-MAT-C-21-08", "HF-MAT-C-21-09"]) {
    const context = getLessonContext(code);
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:combination-formula:${code}:${seed}`);
        const params = combinatoricsCombinationFormulaFamily.generateParams(rng, context);
        assert.deepEqual(combinatoricsCombinationFormulaFamily.validateParams(params), []);
      }),
      { numRuns: 100 },
    );
  }
});

void test("combinatorics.combination-formula.v1: 21-08's n stays small (systematic listing tractable), 21-09's n ranges wider, both match an independent recomputation", () => {
  for (const code of ["HF-MAT-C-21-08", "HF-MAT-C-21-09"]) {
    const context = getLessonContext(code);
    for (let i = 0; i < 50; i++) {
      const rng = createRng(`combination-formula-check:${code}:${i}`);
      const params = combinatoricsCombinationFormulaFamily.generateParams(rng, context);
      if (code === "HF-MAT-C-21-08") assert.ok(params.n >= 3 && params.n <= 6, `21-08 n should stay in [3,6], got ${params.n}`);
      else assert.ok(params.n >= 5 && params.n <= 12, `21-09 n should stay in [5,12], got ${params.n}`);
      const answerKey = combinatoricsCombinationFormulaFamily.buildAnswerKey(params);
      const expected = independentCombinations(params.n, params.r);
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `${code} seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
    }
  }
});

// combinatorics.pascals-triangle.v1
void test("combinatorics.pascals-triangle.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-21-11");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`combinatorics.pascals-triangle.v1:combinatorics-pascals-triangle-v1:HF-MAT-C-21-11:${seed}`);
    const rngB = createRng(`combinatorics.pascals-triangle.v1:combinatorics-pascals-triangle-v1:HF-MAT-C-21-11:${seed}`);
    assert.deepEqual(combinatoricsPascalsTriangleFamily.generateParams(rngA, context), combinatoricsPascalsTriangleFamily.generateParams(rngB, context));
  }
});

void test("combinatorics.pascals-triangle.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-21-11");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:pascals-triangle:${seed}`);
      const params = combinatoricsPascalsTriangleFamily.generateParams(rng, context);
      assert.deepEqual(combinatoricsPascalsTriangleFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("combinatorics.pascals-triangle.v1: answer key matches an independently recomputed K(n,r)", () => {
  const context = getLessonContext("HF-MAT-C-21-11");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`pascals-triangle-check:${i}`);
    const params = combinatoricsPascalsTriangleFamily.generateParams(rng, context);
    const answerKey = combinatoricsPascalsTriangleFamily.buildAnswerKey(params);
    const expected = independentCombinations(params.n, params.r);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// combinatorics.mixed-word-problems.v1
void test("combinatorics.mixed-word-problems.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-21-12");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`combinatorics.mixed-word-problems.v1:combinatorics-mixed-word-problems-v1:HF-MAT-C-21-12:${seed}`);
    const rngB = createRng(`combinatorics.mixed-word-problems.v1:combinatorics-mixed-word-problems-v1:HF-MAT-C-21-12:${seed}`);
    assert.deepEqual(combinatoricsMixedWordProblemsFamily.generateParams(rngA, context), combinatoricsMixedWordProblemsFamily.generateParams(rngB, context));
  }
});

void test("combinatorics.mixed-word-problems.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-21-12");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:mixed-word-problems:${seed}`);
      const params = combinatoricsMixedWordProblemsFamily.generateParams(rng, context);
      assert.deepEqual(combinatoricsMixedWordProblemsFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("combinatorics.mixed-word-problems.v1: all four askFor scenarios appear, the permutation branch's r stays small, and every answer matches an independent recomputation", () => {
  const context = getLessonContext("HF-MAT-C-21-12");
  const seenAskFor = new Set<string>();
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`mixed-word-problems-check:${i}`);
    const params = combinatoricsMixedWordProblemsFamily.generateParams(rng, context);
    seenAskFor.add(params.askFor);
    const answerKey = combinatoricsMixedWordProblemsFamily.buildAnswerKey(params);
    let expected: number;
    if (params.askFor === "multiplikation") expected = params.a * params.b;
    else if (params.askFor === "addition") expected = params.a + params.b;
    else if (params.askFor === "kombination") expected = independentCombinations(params.n, params.r);
    else {
      assert.ok(params.r >= 2 && params.r <= 4, `permutation branch's r should stay in [2,4], got ${params.r}`);
      expected = independentPermutations(params.n, params.r);
    }
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.deepEqual(seenAskFor, new Set(["multiplikation", "addition", "kombination", "permutation"]));
});

void test("all 6 chapter-21 families: boundaryParams all pass validateParams", () => {
  const families = [
    combinatoricsFactorialFamily,
    combinatoricsCountingPrinciplesFamily,
    combinatoricsPermutationVsCombinationFamily,
    combinatoricsCombinationFormulaFamily,
    combinatoricsPascalsTriangleFamily,
    combinatoricsMixedWordProblemsFamily,
  ];
  for (const family of families) {
    const boundary = family.boundaryParams?.() ?? [];
    assert.ok(boundary.length >= 2, `${family.familyId} should define at least 2 boundaryParams`);
    for (const params of boundary) {
      assert.deepEqual(family.validateParams(params as never), [], `${family.familyId}: boundary instance ${JSON.stringify(params)} must itself pass validateParams`);
    }
  }
});

void test("independentFactorial/independentCombinations/independentPermutations helper sanity check (used across this file's independent recomputations)", () => {
  assert.equal(independentFactorial(0), 1);
  assert.equal(independentFactorial(5), 120);
  assert.equal(independentCombinations(6, 3), 20);
  assert.equal(independentCombinations(5, 0), 1);
  assert.equal(independentPermutations(4, 2), 12);
});
