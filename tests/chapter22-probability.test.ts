import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { probabilityOutcomeSpaceFamily } from "../src/lib/exercise-generation/families/probability-outcome-space";
import { probabilityFavorableOutcomesFamily } from "../src/lib/exercise-generation/families/probability-favorable-outcomes";
import { probabilityFieldTableFamily } from "../src/lib/exercise-generation/families/probability-field-table";
import { probabilityMissingProbabilityFamily } from "../src/lib/exercise-generation/families/probability-missing-probability";
import { probabilitySymmetricFieldFamily } from "../src/lib/exercise-generation/families/probability-symmetric-field";
import { probabilityAdditionRuleFamily } from "../src/lib/exercise-generation/families/probability-addition-rule";
import { probabilityComplementRuleFamily } from "../src/lib/exercise-generation/families/probability-complement-rule";
import { probabilityIndependentMultiplicationFamily } from "../src/lib/exercise-generation/families/probability-independent-multiplication";
import { probabilityRepeatedTrialsFamily } from "../src/lib/exercise-generation/families/probability-repeated-trials";
import { probabilityTreeDiagramFamily } from "../src/lib/exercise-generation/families/probability-tree-diagram";
import { probabilityCombinatorialCountingFamily } from "../src/lib/exercise-generation/families/probability-combinatorial-counting";
import { probabilityExpectedValueFamily } from "../src/lib/exercise-generation/families/probability-expected-value";

/**
 * Chapter 22 (Sandsynlighedsregning) — all 12 new families. Every one of
 * them has union-typed or otherwise scenario-branching params, so
 * dedicated per-family tests are used throughout (same precedent as
 * chapters 20/21's own dedicated-tests files) rather than the shared
 * `checkFamily` harness. Every independent recomputation below is
 * written fresh in THIS file, deliberately not reusing each family's own
 * `referenceCheck` oracle — a third, test-level verification layer.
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

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

// probability.outcome-space.v1
void test("probability.outcome-space.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-03");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.outcome-space.v1:probability-outcome-space-v1:HF-MAT-C-22-03:${seed}`);
    const rngB = createRng(`probability.outcome-space.v1:probability-outcome-space-v1:HF-MAT-C-22-03:${seed}`);
    assert.deepEqual(probabilityOutcomeSpaceFamily.generateParams(rngA, context), probabilityOutcomeSpaceFamily.generateParams(rngB, context));
  }
});

void test("probability.outcome-space.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-03");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:outcome-space:${seed}`);
      const params = probabilityOutcomeSpaceFamily.generateParams(rng, context);
      assert.deepEqual(probabilityOutcomeSpaceFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.outcome-space.v1: answer key matches an independently recomputed |U| for every scenario", () => {
  const context = getLessonContext("HF-MAT-C-22-03");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`outcome-space-check:${i}`);
    const params = probabilityOutcomeSpaceFamily.generateParams(rng, context);
    const answerKey = probabilityOutcomeSpaceFamily.buildAnswerKey(params);
    let expected: number;
    if (params.scenario === "one-die") expected = 6;
    else if (params.scenario === "one-coin") expected = 2;
    else if (params.scenario === "two-coins-ordered") expected = 4;
    else if (params.scenario === "two-coins-count-heads") expected = 3;
    else if (params.scenario === "two-dice-sum") expected = 11;
    else expected = (params as { scenario: "bag-of-colors"; colorCount: number }).colorCount;
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// probability.favorable-outcomes.v1
void test("probability.favorable-outcomes.v1: same seed reproduces an identical generated instance, per lesson", () => {
  for (const code of ["HF-MAT-C-22-04", "HF-MAT-C-22-09"]) {
    const context = getLessonContext(code);
    for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
      const rngA = createRng(`probability.favorable-outcomes.v1:probability-favorable-outcomes-v1:${code}:${seed}`);
      const rngB = createRng(`probability.favorable-outcomes.v1:probability-favorable-outcomes-v1:${code}:${seed}`);
      assert.deepEqual(probabilityFavorableOutcomesFamily.generateParams(rngA, context), probabilityFavorableOutcomesFamily.generateParams(rngB, context));
    }
  }
});

void test("probability.favorable-outcomes.v1: property — generateParams's own output always passes validateParams, per lesson", () => {
  for (const code of ["HF-MAT-C-22-04", "HF-MAT-C-22-09"]) {
    const context = getLessonContext(code);
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:favorable-outcomes:${code}:${seed}`);
        const params = probabilityFavorableOutcomesFamily.generateParams(rng, context);
        assert.deepEqual(probabilityFavorableOutcomesFamily.validateParams(params), []);
      }),
      { numRuns: 100 },
    );
  }
});

void test("probability.favorable-outcomes.v1: 22-04 stays die-only, 22-09 can draw all 3 scenarios, both match an independent recomputation", () => {
  const seenScenariosFor2209 = new Set<string>();
  for (const code of ["HF-MAT-C-22-04", "HF-MAT-C-22-09"]) {
    const context = getLessonContext(code);
    for (let i = 0; i < 80; i++) {
      const rng = createRng(`favorable-outcomes-check:${code}:${i}`);
      const params = probabilityFavorableOutcomesFamily.generateParams(rng, context);
      if (code === "HF-MAT-C-22-04") assert.equal(params.scenario, "die");
      else seenScenariosFor2209.add(params.scenario);
      const answerKey = probabilityFavorableOutcomesFamily.buildAnswerKey(params);
      let favorable: number;
      let possible: number;
      if (params.scenario === "die") {
        const faces = [1, 2, 3, 4, 5, 6];
        const threshold = params.threshold ?? 0;
        const matches = (face: number) =>
          params.condition === "lige" ? face % 2 === 0 : params.condition === "ulige" ? face % 2 === 1 : params.condition === "stoerre-end" ? face > threshold : face < threshold;
        favorable = faces.filter(matches).length;
        possible = 6;
      } else {
        favorable = params.favorableCount;
        possible = params.totalCount;
      }
      const outcome = gradeAnswerField(answerKey, roundTo4(favorable / possible));
      assert.ok(outcome.correct, `${code} seed ${i}: independent value ${favorable}/${possible} was graded incorrect against ${JSON.stringify(answerKey)}`);
    }
  }
  assert.equal(seenScenariosFor2209.has("die"), true);
  assert.equal(seenScenariosFor2209.has("balls"), true);
  assert.equal(seenScenariosFor2209.has("cards"), true);
});

// probability.field-table.v1
void test("probability.field-table.v1: same seed reproduces an identical generated instance, per lesson", () => {
  for (const code of ["HF-MAT-C-22-05", "HF-MAT-C-22-06"]) {
    const context = getLessonContext(code);
    for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
      const rngA = createRng(`probability.field-table.v1:probability-field-table-v1:${code}:${seed}`);
      const rngB = createRng(`probability.field-table.v1:probability-field-table-v1:${code}:${seed}`);
      assert.deepEqual(probabilityFieldTableFamily.generateParams(rngA, context), probabilityFieldTableFamily.generateParams(rngB, context));
    }
  }
});

void test("probability.field-table.v1: property — generateParams's own output always passes validateParams, per lesson", () => {
  for (const code of ["HF-MAT-C-22-05", "HF-MAT-C-22-06"]) {
    const context = getLessonContext(code);
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:field-table:${code}:${seed}`);
        const params = probabilityFieldTableFamily.generateParams(rng, context);
        assert.deepEqual(probabilityFieldTableFamily.validateParams(params), []);
      }),
      { numRuns: 100 },
    );
  }
});

void test("probability.field-table.v1: parts always sum to 10, and both askFor branches match an independent recomputation", () => {
  for (const code of ["HF-MAT-C-22-05", "HF-MAT-C-22-06"]) {
    const context = getLessonContext(code);
    for (let i = 0; i < 80; i++) {
      const rng = createRng(`field-table-check:${code}:${i}`);
      const params = probabilityFieldTableFamily.generateParams(rng, context);
      assert.equal(params.parts.reduce((s, p) => s + p, 0), params.total);
      const answerKey = probabilityFieldTableFamily.buildAnswerKey(params);
      const probabilities = params.parts.map((p) => p / params.total);
      const expected = params.askFor === "enkelt-sandsynlighed" ? probabilities[params.targetIndex ?? 0] : (params.unionIndices ?? []).reduce((s, idx) => s + probabilities[idx], 0);
      const outcome = gradeAnswerField(answerKey, roundTo4(expected));
      assert.ok(outcome.correct, `${code} seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
    }
  }
});

// probability.missing-probability.v1
void test("probability.missing-probability.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-07");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.missing-probability.v1:probability-missing-probability-v1:HF-MAT-C-22-07:${seed}`);
    const rngB = createRng(`probability.missing-probability.v1:probability-missing-probability-v1:HF-MAT-C-22-07:${seed}`);
    assert.deepEqual(probabilityMissingProbabilityFamily.generateParams(rngA, context), probabilityMissingProbabilityFamily.generateParams(rngB, context));
  }
});

void test("probability.missing-probability.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-07");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:missing-probability:${seed}`);
      const params = probabilityMissingProbabilityFamily.generateParams(rng, context);
      assert.deepEqual(probabilityMissingProbabilityFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.missing-probability.v1: both unit branches (percent/decimal) match an independent 100-minus-sum / 1-minus-sum recomputation", () => {
  const context = getLessonContext("HF-MAT-C-22-07");
  const seenUnits = new Set<boolean>();
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`missing-probability-check:${i}`);
    const params = probabilityMissingProbabilityFamily.generateParams(rng, context);
    seenUnits.add(params.asPercent);
    const answerKey = probabilityMissingProbabilityFamily.buildAnswerKey(params);
    const sumPercent = params.knownPercents.reduce((s, p) => s + p, 0);
    const missingPercent = 100 - sumPercent;
    const expected = params.asPercent ? missingPercent : missingPercent / 100;
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.deepEqual(seenUnits, new Set([true, false]));
});

// probability.symmetric-field.v1
void test("probability.symmetric-field.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-08");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.symmetric-field.v1:probability-symmetric-field-v1:HF-MAT-C-22-08:${seed}`);
    const rngB = createRng(`probability.symmetric-field.v1:probability-symmetric-field-v1:HF-MAT-C-22-08:${seed}`);
    assert.deepEqual(probabilitySymmetricFieldFamily.generateParams(rngA, context), probabilitySymmetricFieldFamily.generateParams(rngB, context));
  }
});

void test("probability.symmetric-field.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-08");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:symmetric-field:${seed}`);
      const params = probabilitySymmetricFieldFamily.generateParams(rng, context);
      assert.deepEqual(probabilitySymmetricFieldFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.symmetric-field.v1: answer key matches an independently recomputed 1/n", () => {
  const context = getLessonContext("HF-MAT-C-22-08");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`symmetric-field-check:${i}`);
    const params = probabilitySymmetricFieldFamily.generateParams(rng, context);
    const answerKey = probabilitySymmetricFieldFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, roundTo4(1 / params.n));
    assert.ok(outcome.correct, `seed ${i}: independent value ${roundTo4(1 / params.n)} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// probability.addition-rule.v1
void test("probability.addition-rule.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-11");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.addition-rule.v1:probability-addition-rule-v1:HF-MAT-C-22-11:${seed}`);
    const rngB = createRng(`probability.addition-rule.v1:probability-addition-rule-v1:HF-MAT-C-22-11:${seed}`);
    assert.deepEqual(probabilityAdditionRuleFamily.generateParams(rngA, context), probabilityAdditionRuleFamily.generateParams(rngB, context));
  }
});

void test("probability.addition-rule.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-11");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:addition-rule:${seed}`);
      const params = probabilityAdditionRuleFamily.generateParams(rng, context);
      assert.deepEqual(probabilityAdditionRuleFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.addition-rule.v1: both scenarios match an independent recomputation (percent-sum for disjoint, true union/6 for die-events)", () => {
  const context = getLessonContext("HF-MAT-C-22-11");
  function matches(face: number, condition: string, value: number | undefined): boolean {
    if (condition === "lige") return face % 2 === 0;
    if (condition === "ulige") return face % 2 === 1;
    if (condition === "stoerre-end") return face > (value ?? 0);
    if (condition === "mindre-end") return face < (value ?? 7);
    return face === value;
  }
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`addition-rule-check:${i}`);
    const params = probabilityAdditionRuleFamily.generateParams(rng, context);
    const answerKey = probabilityAdditionRuleFamily.buildAnswerKey(params);
    let expected: number;
    if (params.scenario === "disjoint") {
      expected = (params.partsA * 10 + params.partsB * 10) / 100;
    } else {
      const faces = [1, 2, 3, 4, 5, 6];
      const unionCount = faces.filter((f) => matches(f, params.conditionA, params.valueA) || matches(f, params.conditionB, params.valueB)).length;
      expected = unionCount / 6;
    }
    const outcome = gradeAnswerField(answerKey, roundTo4(expected));
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// probability.complement-rule.v1
void test("probability.complement-rule.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-12");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.complement-rule.v1:probability-complement-rule-v1:HF-MAT-C-22-12:${seed}`);
    const rngB = createRng(`probability.complement-rule.v1:probability-complement-rule-v1:HF-MAT-C-22-12:${seed}`);
    assert.deepEqual(probabilityComplementRuleFamily.generateParams(rngA, context), probabilityComplementRuleFamily.generateParams(rngB, context));
  }
});

void test("probability.complement-rule.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-12");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:complement-rule:${seed}`);
      const params = probabilityComplementRuleFamily.generateParams(rng, context);
      assert.deepEqual(probabilityComplementRuleFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.complement-rule.v1: both branches match an independent 1-minus recomputation", () => {
  const context = getLessonContext("HF-MAT-C-22-12");
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`complement-rule-check:${i}`);
    const params = probabilityComplementRuleFamily.generateParams(rng, context);
    const answerKey = probabilityComplementRuleFamily.buildAnswerKey(params);
    const expected = params.askFor === "direkte" ? 1 - params.probabilityA : 1 - (1 - params.successProbability) ** params.trialCount;
    const outcome = gradeAnswerField(answerKey, roundTo4(expected));
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// probability.independent-multiplication.v1
void test("probability.independent-multiplication.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-13");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.independent-multiplication.v1:probability-independent-multiplication-v1:HF-MAT-C-22-13:${seed}`);
    const rngB = createRng(`probability.independent-multiplication.v1:probability-independent-multiplication-v1:HF-MAT-C-22-13:${seed}`);
    assert.deepEqual(probabilityIndependentMultiplicationFamily.generateParams(rngA, context), probabilityIndependentMultiplicationFamily.generateParams(rngB, context));
  }
});

void test("probability.independent-multiplication.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-13");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:independent-multiplication:${seed}`);
      const params = probabilityIndependentMultiplicationFamily.generateParams(rng, context);
      assert.deepEqual(probabilityIndependentMultiplicationFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.independent-multiplication.v1: answer key matches an independent 36-cell table enumeration", () => {
  const context = getLessonContext("HF-MAT-C-22-13");
  function matches(face: number, condition: string, value: number | undefined): boolean {
    if (condition === "lig-med") return face === value;
    if (condition === "lige") return face % 2 === 0;
    return face > (value ?? 0);
  }
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`independent-multiplication-check:${i}`);
    const params = probabilityIndependentMultiplicationFamily.generateParams(rng, context);
    const answerKey = probabilityIndependentMultiplicationFamily.buildAnswerKey(params);
    let favorable = 0;
    for (let red = 1; red <= 6; red++) {
      for (let blue = 1; blue <= 6; blue++) {
        if (matches(red, params.conditionA, params.valueA) && matches(blue, params.conditionB, params.valueB)) favorable++;
      }
    }
    const outcome = gradeAnswerField(answerKey, roundTo4(favorable / 36));
    assert.ok(outcome.correct, `seed ${i}: independent value ${favorable}/36 was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// probability.repeated-trials.v1
void test("probability.repeated-trials.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-14");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.repeated-trials.v1:probability-repeated-trials-v1:HF-MAT-C-22-14:${seed}`);
    const rngB = createRng(`probability.repeated-trials.v1:probability-repeated-trials-v1:HF-MAT-C-22-14:${seed}`);
    assert.deepEqual(probabilityRepeatedTrialsFamily.generateParams(rngA, context), probabilityRepeatedTrialsFamily.generateParams(rngB, context));
  }
});

void test("probability.repeated-trials.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-14");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:repeated-trials:${seed}`);
      const params = probabilityRepeatedTrialsFamily.generateParams(rng, context);
      assert.deepEqual(probabilityRepeatedTrialsFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

const REPEATED_TRIALS_SETUP_PROBABILITIES = [0.5, 0.4];

void test("probability.repeated-trials.v1: both branches match an independent recomputation (direct product for a sequence, K(n,k) binomial sum for exact-k)", () => {
  const context = getLessonContext("HF-MAT-C-22-14");
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`repeated-trials-check:${i}`);
    const params = probabilityRepeatedTrialsFamily.generateParams(rng, context);
    const answerKey = probabilityRepeatedTrialsFamily.buildAnswerKey(params);
    const p = REPEATED_TRIALS_SETUP_PROBABILITIES[params.setupIndex];
    let expected: number;
    if (params.askFor === "bestemt-raekkefoelge") {
      expected = params.sequence.reduce((product, isSuccess) => product * (isSuccess ? p : 1 - p), 1);
    } else {
      expected = independentCombinations(params.trialCount, params.successCount) * p ** params.successCount * (1 - p) ** (params.trialCount - params.successCount);
    }
    const outcome = gradeAnswerField(answerKey, roundTo4(expected));
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

void test("probability.repeated-trials.v1: the explanation's own displayed total always grades as correct against the answer key (2026-12-12 independent-audit finding: rounding the per-sequence probability BEFORE multiplying by waysCount compounded the rounding error — trialCount:5, successCount:2, setupIndex:0 displayed \"0,313\" against an answer key of 0,3125, outside grading tolerance)", () => {
  const extractDisplayedTotal = (explanationDa: string): number => {
    const match = explanationDa.match(/=\s*(-?[\d.,]+)\.$/);
    assert.ok(match, `explanation should end in "= <total>.": ${explanationDa}`);
    return Number(match![1].replace(",", "."));
  };

  // The exact two repro cases from the audit.
  for (const params of [
    { askFor: "praecis-k-success" as const, setupIndex: 0, trialCount: 5, successCount: 2 },
    { askFor: "praecis-k-success" as const, setupIndex: 1, trialCount: 5, successCount: 2 },
  ]) {
    const answerKey = probabilityRepeatedTrialsFamily.buildAnswerKey(params);
    const displayedTotal = extractDisplayedTotal(probabilityRepeatedTrialsFamily.buildExplanationDa(params));
    const outcome = gradeAnswerField(answerKey, displayedTotal);
    assert.ok(outcome.correct, `${JSON.stringify(params)}: displayed total ${displayedTotal} graded incorrect against answer key ${JSON.stringify(answerKey)}`);
  }

  // A broader generated sweep, both askFor branches.
  const context = getLessonContext("HF-MAT-C-22-14");
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`repeated-trials-explanation-check:${i}`);
    const params = probabilityRepeatedTrialsFamily.generateParams(rng, context);
    const answerKey = probabilityRepeatedTrialsFamily.buildAnswerKey(params);
    const displayedTotal = extractDisplayedTotal(probabilityRepeatedTrialsFamily.buildExplanationDa(params));
    const outcome = gradeAnswerField(answerKey, displayedTotal);
    assert.ok(outcome.correct, `seed ${i}, ${JSON.stringify(params)}: displayed total ${displayedTotal} graded incorrect against answer key ${JSON.stringify(answerKey)}`);
  }
});

void test("probability.repeated-trials.v1: every number stated in the explanation's own final multiplication is LITERALLY true arithmetic, not just separately close to the right ballpark (2026-12-12 independent-audit finding #2: \"10 · 0,0313 = 0,3125\" is a false equation — 10 · 0,0313 is actually 0,313 — even though 0,3125 itself was already correct against the answer key)", () => {
  const extractFinalEquation = (explanationDa: string): { factors: number[]; result: number } => {
    const match = explanationDa.match(/([\d.,]+(?:\s*·\s*[\d.,]+)*)\s*=\s*(-?[\d.,]+)\.$/);
    assert.ok(match, `explanation should end in "a · b · ... = result.": ${explanationDa}`);
    const factors = match![1].split("·").map((f) => Number(f.trim().replace(",", ".")));
    const result = Number(match![2].replace(",", "."));
    return { factors, result };
  };

  const context = getLessonContext("HF-MAT-C-22-14");
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`repeated-trials-literal-arithmetic-check:${i}`);
    const params = probabilityRepeatedTrialsFamily.generateParams(rng, context);
    const explanation = probabilityRepeatedTrialsFamily.buildExplanationDa(params);
    const { factors, result } = extractFinalEquation(explanation);
    const trueProduct = factors.reduce((a, b) => a * b, 1);
    assert.ok(
      Math.abs(trueProduct - result) < 1e-9,
      `seed ${i}, ${JSON.stringify(params)}: stated equation is false — ${factors.join(" · ")} actually equals ${trueProduct}, not the displayed ${result}. Explanation: ${explanation}`,
    );
  }

  // The exact repro from the audit: 10 · 0,0313 = 0,3125 must no longer
  // appear — the per-sequence factor itself must now be precise enough
  // that 10 times it genuinely equals the displayed total.
  const repro = { askFor: "praecis-k-success" as const, setupIndex: 0, trialCount: 5, successCount: 2 };
  const explanation = probabilityRepeatedTrialsFamily.buildExplanationDa(repro);
  assert.doesNotMatch(explanation, /0,0313/, "the old, insufficiently-precise rounding must not reappear");
  const { factors, result } = extractFinalEquation(explanation);
  assert.ok(Math.abs(factors.reduce((a, b) => a * b, 1) - result) < 1e-9);
});

// probability.tree-diagram.v1
void test("probability.tree-diagram.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-15");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.tree-diagram.v1:probability-tree-diagram-v1:HF-MAT-C-22-15:${seed}`);
    const rngB = createRng(`probability.tree-diagram.v1:probability-tree-diagram-v1:HF-MAT-C-22-15:${seed}`);
    assert.deepEqual(probabilityTreeDiagramFamily.generateParams(rngA, context), probabilityTreeDiagramFamily.generateParams(rngB, context));
  }
});

void test("probability.tree-diagram.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-15");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:tree-diagram:${seed}`);
      const params = probabilityTreeDiagramFamily.generateParams(rng, context);
      assert.deepEqual(probabilityTreeDiagramFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.tree-diagram.v1: both branches match an independent leaf-sum recomputation", () => {
  const context = getLessonContext("HF-MAT-C-22-15");
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`tree-diagram-check:${i}`);
    const params = probabilityTreeDiagramFamily.generateParams(rng, context);
    const answerKey = probabilityTreeDiagramFamily.buildAnswerKey(params);
    const pA = params.pA;
    let expected: number;
    if (params.askFor === "en-bestemt-vej") {
      const pFirst = params.firstIsA ? pA : 1 - pA;
      const pSecond = params.secondIsA ? pA : 1 - pA;
      expected = pFirst * pSecond;
    } else {
      expected = 2 * pA * (1 - pA);
    }
    const outcome = gradeAnswerField(answerKey, roundTo4(expected));
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

// probability.combinatorial-counting.v1
void test("probability.combinatorial-counting.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-16");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.combinatorial-counting.v1:probability-combinatorial-counting-v1:HF-MAT-C-22-16:${seed}`);
    const rngB = createRng(`probability.combinatorial-counting.v1:probability-combinatorial-counting-v1:HF-MAT-C-22-16:${seed}`);
    assert.deepEqual(probabilityCombinatorialCountingFamily.generateParams(rngA, context), probabilityCombinatorialCountingFamily.generateParams(rngB, context));
  }
});

void test("probability.combinatorial-counting.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-16");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:combinatorial-counting:${seed}`);
      const params = probabilityCombinatorialCountingFamily.generateParams(rng, context);
      assert.deepEqual(probabilityCombinatorialCountingFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.combinatorial-counting.v1: all three askFor scenarios match an independent K(n,r)-based recomputation", () => {
  const context = getLessonContext("HF-MAT-C-22-16");
  const seenAskFor = new Set<string>();
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`combinatorial-counting-check:${i}`);
    const params = probabilityCombinatorialCountingFamily.generateParams(rng, context);
    seenAskFor.add(params.askFor);
    const answerKey = probabilityCombinatorialCountingFamily.buildAnswerKey(params);
    const total = params.redCount + params.blueCount;
    const possible = independentCombinations(total, 2);
    let favorable: number;
    if (params.askFor === "to-ens-farve") favorable = independentCombinations(params.targetColor === "rød" ? params.redCount : params.blueCount, 2);
    else if (params.askFor === "en-af-hver") favorable = params.redCount * params.blueCount;
    else favorable = independentCombinations(params.redCount, 2) + independentCombinations(params.blueCount, 2);
    const outcome = gradeAnswerField(answerKey, roundTo4(favorable / possible));
    assert.ok(outcome.correct, `seed ${i}: independent value ${favorable}/${possible} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.deepEqual(seenAskFor, new Set(["to-ens-farve", "en-af-hver", "to-ens-farve-begge"]));
});

// probability.expected-value.v1
void test("probability.expected-value.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-22-17");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`probability.expected-value.v1:probability-expected-value-v1:HF-MAT-C-22-17:${seed}`);
    const rngB = createRng(`probability.expected-value.v1:probability-expected-value-v1:HF-MAT-C-22-17:${seed}`);
    assert.deepEqual(probabilityExpectedValueFamily.generateParams(rngA, context), probabilityExpectedValueFamily.generateParams(rngB, context));
  }
});

void test("probability.expected-value.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-22-17");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:expected-value:${seed}`);
      const params = probabilityExpectedValueFamily.generateParams(rng, context);
      assert.deepEqual(probabilityExpectedValueFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("probability.expected-value.v1: parts always sum to 10, and the answer matches an independent net-gain-weighted-sum recomputation", () => {
  const context = getLessonContext("HF-MAT-C-22-17");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`expected-value-check:${i}`);
    const params = probabilityExpectedValueFamily.generateParams(rng, context);
    assert.equal(params.parts.reduce((s, p) => s + p, 0), 10);
    const answerKey = probabilityExpectedValueFamily.buildAnswerKey(params);
    const expected = params.payouts.reduce((sum, payout, idx) => sum + (payout - params.entryFee) * (params.parts[idx] / 10), 0);
    const outcome = gradeAnswerField(answerKey, Math.round(expected * 100) / 100);
    assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

void test("all 12 chapter-22 families: boundaryParams all pass validateParams", () => {
  const families = [
    probabilityOutcomeSpaceFamily,
    probabilityFavorableOutcomesFamily,
    probabilityFieldTableFamily,
    probabilityMissingProbabilityFamily,
    probabilitySymmetricFieldFamily,
    probabilityAdditionRuleFamily,
    probabilityComplementRuleFamily,
    probabilityIndependentMultiplicationFamily,
    probabilityRepeatedTrialsFamily,
    probabilityTreeDiagramFamily,
    probabilityCombinatorialCountingFamily,
    probabilityExpectedValueFamily,
  ];
  for (const family of families) {
    const boundary = family.boundaryParams?.() ?? [];
    assert.ok(boundary.length >= 2, `${family.familyId} should define at least 2 boundaryParams`);
    for (const params of boundary) {
      assert.deepEqual(family.validateParams(params as never), [], `${family.familyId}: boundary instance ${JSON.stringify(params)} must itself pass validateParams`);
    }
  }
});

void test("independentFactorial/independentCombinations helper sanity check (used across this file's independent recomputations)", () => {
  assert.equal(independentFactorial(0), 1);
  assert.equal(independentFactorial(5), 120);
  assert.equal(independentCombinations(6, 2), 15);
  assert.equal(independentCombinations(3, 2), 3);
});
