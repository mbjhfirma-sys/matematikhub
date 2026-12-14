import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import {
  salesGrowthDemoFamily,
  populationDeclineDemoFamily,
  taxiFareDemoFamily,
  printerRentalDemoFamily,
  bacteriaCultureDemoFamily,
} from "../src/lib/exercise-generation/families/configurable/pilot-configs";
import type { LinearRelationParams } from "../src/lib/exercise-generation/families/configurable/linear-relation-template";

/**
 * Data-driven exercise authoring pilot §3/§5 — proves the five pilot
 * configs are real, gradeable, mathematically correct exercises, using
 * the same contract-test shape `tests/percentage-families.test.ts`
 * already established for hand-written families (reproducibility,
 * diversity, an INDEPENDENTLY recomputed answer, non-empty text) — the
 * point being that a CONFIGURED family must clear the exact same bar a
 * hand-written one does, not a lower one.
 */

function checkConfiguredFamily(
  family: {
    familyId: string;
    generatorVersion: string;
    supportedLessonCodes: readonly string[];
    generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => LinearRelationParams;
    validateParams: (params: LinearRelationParams) => string[];
    buildPromptDa: (params: LinearRelationParams) => string;
    buildExplanationDa: (params: LinearRelationParams) => string;
    buildHintsDa: (params: LinearRelationParams) => string[];
    buildAnswerKey: (params: LinearRelationParams) => { kind: "decimal"; expected: number; decimalPlaces: number; absoluteTolerance: number };
    referenceCheck?: (params: LinearRelationParams, answerKey: { kind: "decimal"; expected: number; decimalPlaces: number; absoluteTolerance: number }) => { ok: boolean; detail?: string };
  },
  independentValue: (params: LinearRelationParams) => number,
) {
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42", "hello-world"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context), `seed ${seed} did not reproduce identically`);
    }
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
    for (let i = 0; i < 80; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const outcome = gradeAnswerField(answerKey, independentValue(params));
      assert.ok(outcome.correct, `seed ${i}: independent value ${independentValue(params)} was graded incorrect against ${JSON.stringify(answerKey)} (params: ${JSON.stringify(params)})`);
    }
  });

  void test(`${family.familyId}: referenceCheck (the second oracle) agrees with buildAnswerKey on every generated instance`, () => {
    for (let i = 0; i < 40; i++) {
      const rng = createRng(`ref-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const outcome = family.referenceCheck?.(params, answerKey);
      assert.ok(outcome?.ok, `seed ${i}: referenceCheck disagreed (${outcome?.detail}) for params ${JSON.stringify(params)}`);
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

// 1. Sales growth (rate -> factor): a = 1 + r.
checkConfiguredFamily(salesGrowthDemoFamily, (p) => 1 + p.base / 100);

// 2. Population decline (factor -> rate): recompute r by a DIFFERENT path
// (from the computed factor), never trusting params.base directly.
checkConfiguredFamily(populationDeclineDemoFamily, (p) => {
  const factor = 1 + p.base / 100;
  return Math.round((factor - 1) * 100);
});

// 3. Taxi fare (km -> price): recompute via the raw formula, independent
// of buildAnswerKey's own arithmetic path.
checkConfiguredFamily(taxiFareDemoFamily, (p) => p.slope * p.base + p.intercept);

// 4. Printer rental (price -> pages): the "given" total cost is itself
// slope*base+intercept; recompute pages by dividing back out.
checkConfiguredFamily(printerRentalDemoFamily, (p) => {
  const totalCost = p.slope * p.base + p.intercept;
  return (totalCost - p.intercept) / p.slope;
});

// 5. Bacteria culture (rate -> factor), finer rounding.
checkConfiguredFamily(bacteriaCultureDemoFamily, (p) => 1 + p.base / 100);

void test("authoring pilot: the misconception hook fires for the specific documented mistake, growth-factor configs", () => {
  const context = getLessonContext(salesGrowthDemoFamily.supportedLessonCodes[0]);
  for (let i = 0; i < 40; i++) {
    const rng = createRng(`misconception:${i}`);
    const params = salesGrowthDemoFamily.generateParams(rng, context);
    const r = params.base / 100;
    const feedback = salesGrowthDemoFamily.buildMisconceptionFeedbackDa?.(params, r);
    assert.ok(feedback && feedback.length > 0, `expected misconception feedback when answering with r=${r} instead of a`);
  }
});

void test("authoring pilot: the taxi-fare misconception hook fires for forgetting the start fee", () => {
  const context = getLessonContext(taxiFareDemoFamily.supportedLessonCodes[0]);
  for (let i = 0; i < 40; i++) {
    const rng = createRng(`taxi-misconception:${i}`);
    const params = taxiFareDemoFamily.generateParams(rng, context);
    const forgotStartFee = params.slope * params.base;
    const feedback = taxiFareDemoFamily.buildMisconceptionFeedbackDa?.(params, forgotStartFee);
    assert.ok(feedback && feedback.length > 0, `expected misconception feedback when answering with ${forgotStartFee} (start fee forgotten)`);
  }
});
