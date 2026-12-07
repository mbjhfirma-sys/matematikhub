import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { methodsInstructionVerbClassificationFamily, type InstructionVerbParams } from "../src/lib/exercise-generation/families/methods-instruction-verb-classification";
import { methodsSpotTheErrorFamily, type SpotTheErrorParams } from "../src/lib/exercise-generation/families/methods-spot-the-error";

/**
 * Chapter 23 (Matematiske metoder og eksamensforberedelse) — the 2
 * dedicated families built this session. Both have union/lookup-typed
 * params, so dedicated per-family tests are used (same precedent as
 * chapters 20/21/22's own dedicated-tests files). Every independent
 * recomputation below is written fresh in THIS file, deliberately not
 * reusing each family's own `referenceCheck` oracle — a third,
 * test-level verification layer.
 */

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Independent category derivation — a third mechanism, distinct from
 * both VERB_CASES's direct lookup and the family's own
 * categoryViaWordFamily oracle: a fixed switch on the verb's FIRST WORD. */
function independentCategoryFromVerb(verbDa: string): string {
  const firstWord = verbDa.split(/[ ,]/)[0].toLowerCase();
  switch (firstWord) {
    case "beregn":
      return "beregning";
    case "aflæs":
      return "aflæsning";
    case "forklar":
      return "forklaring";
    case "begrund":
      return "begrundelse";
    case "undersøg":
      return "undersøgelse";
    case "udled":
    case "bevis":
      return "bevis/udledning";
    default:
      throw new Error(`independentCategoryFromVerb: unrecognized first word "${firstWord}" in "${verbDa}"`);
  }
}

void test("methods.instruction-verb-classification.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-23-14");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`methods.instruction-verb-classification.v1:methods-instruction-verb-classification-v1:HF-MAT-C-23-14:${seed}`);
    const rngB = createRng(`methods.instruction-verb-classification.v1:methods-instruction-verb-classification-v1:HF-MAT-C-23-14:${seed}`);
    assert.deepEqual(
      methodsInstructionVerbClassificationFamily.generateParams(rngA, context),
      methodsInstructionVerbClassificationFamily.generateParams(rngB, context),
    );
  }
});

void test("methods.instruction-verb-classification.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-23-14");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:instruction-verb:${seed}`);
      const params = methodsInstructionVerbClassificationFamily.generateParams(rng, context);
      assert.deepEqual(methodsInstructionVerbClassificationFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("methods.instruction-verb-classification.v1: answer key matches an independently recomputed category", () => {
  const context = getLessonContext("HF-MAT-C-23-14");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`instruction-verb-check:${i}`);
    const params: InstructionVerbParams = methodsInstructionVerbClassificationFamily.generateParams(rng, context);
    const answerKey = methodsInstructionVerbClassificationFamily.buildAnswerKey(params);
    const independent = independentCategoryFromVerb(params.verbDa);
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i}: independent category "${independent}" was graded incorrect against ${JSON.stringify(answerKey)} (verb: "${params.verbDa}")`);
  }
});

void test("methods.instruction-verb-classification.v1: a wrong category is graded incorrect", () => {
  const context = getLessonContext("HF-MAT-C-23-14");
  const rng = createRng("wrong-category-check");
  const params = methodsInstructionVerbClassificationFamily.generateParams(rng, context);
  const answerKey = methodsInstructionVerbClassificationFamily.buildAnswerKey(params);
  const wrongCategory = params.categoryDa === "beregning" ? "aflæsning" : "beregning";
  const outcome = gradeAnswerField(answerKey, wrongCategory);
  assert.ok(!outcome.correct, `a mismatched category ("${wrongCategory}" vs. "${params.categoryDa}") should be graded incorrect`);
});

/** Independent correct-result derivation per scenario — each using a
 * DIFFERENT algebraic form than both `correctResult` and the family's
 * own `referenceCheck`. */
function independentCorrectResult(params: SpotTheErrorParams): number {
  switch (params.scenario) {
    case "double-negative":
      return params.b - -params.a;
    case "equation-balance": {
      const e = params.c * params.x + params.d;
      return (e - params.d) / params.c;
    }
    case "percent-growth":
      return roundTo4((params.price * (100 + params.percent)) / 100);
    case "function-notation":
      return params.k * params.a + params.b;
    case "pythagoras-leg": {
      const diff = params.hyp ** 2 - params.leg ** 2;
      return roundTo4(Math.pow(diff, 0.5));
    }
  }
}

void test("methods.spot-the-error.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-23-15");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`methods.spot-the-error.v1:methods-spot-the-error-v1:HF-MAT-C-23-15:${seed}`);
    const rngB = createRng(`methods.spot-the-error.v1:methods-spot-the-error-v1:HF-MAT-C-23-15:${seed}`);
    assert.deepEqual(methodsSpotTheErrorFamily.generateParams(rngA, context), methodsSpotTheErrorFamily.generateParams(rngB, context));
  }
});

void test("methods.spot-the-error.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-23-15");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:spot-the-error:${seed}`);
      const params = methodsSpotTheErrorFamily.generateParams(rng, context);
      assert.deepEqual(methodsSpotTheErrorFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("methods.spot-the-error.v1: answer key matches an independently recomputed correct result, across all 5 scenarios", () => {
  const context = getLessonContext("HF-MAT-C-23-15");
  const seenScenarios = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`spot-the-error-check:${i}`);
    const params: SpotTheErrorParams = methodsSpotTheErrorFamily.generateParams(rng, context);
    seenScenarios.add(params.scenario);
    const answerKey = methodsSpotTheErrorFamily.buildAnswerKey(params);
    const independent = roundTo4(independentCorrectResult(params));
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i} (${params.scenario}): independent value ${independent} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.equal(seenScenarios.size, 5, `expected all 5 scenarios to appear across 300 samples, saw: ${[...seenScenarios].join(", ")}`);
});

void test("methods.spot-the-error.v1: boundaryParams reproduce the manuscript's own exact numbers", () => {
  const boundary = methodsSpotTheErrorFamily.boundaryParams!();
  assert.equal(boundary.length, 5);
  for (const params of boundary) {
    assert.deepEqual(methodsSpotTheErrorFamily.validateParams(params), []);
    const answerKey = methodsSpotTheErrorFamily.buildAnswerKey(params);
    const independent = roundTo4(independentCorrectResult(params));
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `boundary case ${params.scenario}: independent value ${independent} mismatched ${JSON.stringify(answerKey)}`);
  }
  const doubleNeg = boundary.find((p) => p.scenario === "double-negative")!;
  assert.deepEqual(methodsSpotTheErrorFamily.buildAnswerKey(doubleNeg), { kind: "decimal", expected: 8, decimalPlaces: 4, absoluteTolerance: 0.0001 });
  const pyth = boundary.find((p) => p.scenario === "pythagoras-leg")!;
  assert.deepEqual(methodsSpotTheErrorFamily.buildAnswerKey(pyth), { kind: "decimal", expected: 4, decimalPlaces: 4, absoluteTolerance: 0.0001 });
});
