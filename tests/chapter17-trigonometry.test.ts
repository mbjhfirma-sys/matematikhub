import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { correctRelationship, RELATIONSHIP_NAME_DA } from "../src/lib/validation/triangle-task";
import { triangleTaskCosFamily } from "../src/lib/exercise-generation/families/triangle-task-cos";
import { triangleTaskTanFamily } from "../src/lib/exercise-generation/families/triangle-task-tan";
import { triangleTrigChooseFunctionFamily } from "../src/lib/exercise-generation/families/triangle-trig-choose-function";
import { triangleTrigComputeSideSinFamily } from "../src/lib/exercise-generation/families/triangle-trig-compute-side-sin";
import { triangleTrigComputeSideCosFamily } from "../src/lib/exercise-generation/families/triangle-trig-compute-side-cos";
import { triangleTrigComputeSideTanFamily } from "../src/lib/exercise-generation/families/triangle-trig-compute-side-tan";
import { triangleTrigInverseSinFamily } from "../src/lib/exercise-generation/families/triangle-trig-inverse-sin";
import { triangleTrigInverseCosFamily } from "../src/lib/exercise-generation/families/triangle-trig-inverse-cos";
import { triangleTrigInverseTanFamily } from "../src/lib/exercise-generation/families/triangle-trig-inverse-tan";
import { triangleTrigTableValueFamily } from "../src/lib/exercise-generation/families/triangle-trig-table-value";
import { triangleTrigSolveTriangleFamily } from "../src/lib/exercise-generation/families/triangle-trig-solve-triangle";
import { triangleTrigPracticalApplicationFamily } from "../src/lib/exercise-generation/families/triangle-trig-practical-application";

/**
 * Chapter 17 ("Trigonometri i retvinklede trekanter") — all 12 new
 * families. Same `checkFamily` harness as the other chapterNN test
 * files (duplicated locally, this repo's own established convention),
 * covering the 9 `DecimalField` families, plus dedicated tests for the
 * 2 `triangle-task.*` families (a custom, non-`AnswerField`
 * `{unknownSideRole,unknownValue}` answer key, same as the original
 * `triangleTaskSinFamily`) and the 1 `CategoricalField` family
 * (`triangle-trig.choose-function.v1`).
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

checkFamily(
  triangleTrigComputeSideSinFamily,
  (p) => Math.round((p.template === "find-opposite" ? p.hypotenuse * Math.sin((p.angleDegrees * Math.PI) / 180) : p.opposite / Math.sin((p.angleDegrees * Math.PI) / 180)) * 100) / 100,
  10,
);

checkFamily(
  triangleTrigComputeSideCosFamily,
  (p) => Math.round((p.template === "find-adjacent" ? p.hypotenuse * Math.cos((p.angleDegrees * Math.PI) / 180) : p.adjacent / Math.cos((p.angleDegrees * Math.PI) / 180)) * 100) / 100,
  10,
);

checkFamily(
  triangleTrigComputeSideTanFamily,
  (p) => Math.round((p.template === "find-opposite" ? p.adjacent * Math.tan((p.angleDegrees * Math.PI) / 180) : p.opposite / Math.tan((p.angleDegrees * Math.PI) / 180)) * 100) / 100,
  10,
);

checkFamily(triangleTrigInverseSinFamily, (p) => Math.round(((Math.asin(p.opposite / p.hypotenuse) * 180) / Math.PI) * 10) / 10, 10);

checkFamily(triangleTrigInverseCosFamily, (p) => Math.round(((Math.acos(p.adjacent / p.hypotenuse) * 180) / Math.PI) * 10) / 10, 10);

checkFamily(triangleTrigInverseTanFamily, (p) => Math.round(((Math.atan(p.opposite / p.adjacent) * 180) / Math.PI) * 10) / 10, 10);

checkFamily(
  triangleTrigTableValueFamily,
  (p) => {
    const theta = (p.angleDegrees * Math.PI) / 180;
    const liveValue = { sin: Math.sin(theta), cos: Math.cos(theta), tan: Math.tan(theta) }[p.fn];
    const raw = p.template === "find-numerator" ? p.knownValue * liveValue : p.knownValue / liveValue;
    return Math.round(raw * 100) / 100;
  },
  10,
);

checkFamily(
  triangleTrigSolveTriangleFamily,
  (p) => {
    if (p.askFor === "other-angle") return Math.round((90 - p.givenAngleDegrees) * 10) / 10;
    const theta = (p.givenAngleDegrees * Math.PI) / 180;
    const hyp = p.knownSideRole === "hypotenuse" ? p.knownSideValue : p.knownSideRole === "opposite" ? p.knownSideValue / Math.sin(theta) : p.knownSideValue / Math.cos(theta);
    const bySide = { hypotenuse: hyp, opposite: hyp * Math.sin(theta), adjacent: hyp * Math.cos(theta) };
    return Math.round(bySide[p.askFor as "hypotenuse" | "opposite" | "adjacent"] * 100) / 100;
  },
  10,
);

checkFamily(
  triangleTrigPracticalApplicationFamily,
  (p) => {
    if (p.template === "height-from-angle") {
      return Math.round((p.eyeHeight + p.horizontalDistance * Math.tan((p.angleDegrees * Math.PI) / 180)) * 100) / 100;
    }
    return Math.round(((Math.atan(p.rise / p.run) * 180) / Math.PI) * 10) / 10;
  },
  10,
);

// --- triangle-task.cos.right-triangle.v1 / triangle-task.tan.right-triangle.v1 ---
// Custom {unknownSideRole,unknownValue} answer key, same shape as the
// original triangleTaskSinFamily — mirrors tests/exercise-generation.test.ts's
// own pattern for that sibling family.

for (const [family, catalogueCode, relationship] of [
  [triangleTaskCosFamily, "HF-MAT-C-17-08", "cos"],
  [triangleTaskTanFamily, "HF-MAT-C-17-09", "tan"],
] as const) {
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42", "hello-world"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context));
    }
  });

  void test(`${family.familyId}: 50 distinct seeds produce genuine diversity`, () => {
    const seen = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const rng = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${i}`);
      seen.add(JSON.stringify(family.generateParams(rng, context)));
    }
    assert.ok(seen.size >= 8, `expected real diversity, got only ${seen.size} distinct instances`);
  });

  void test(`${family.familyId}: never generates outside this lesson's manuscript scope (${relationship} only)`, () => {
    for (let i = 0; i < 200; i++) {
      const rng = createRng(`scope-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const rel = correctRelationship(params.knownSideRole, params.unknownSideRole);
      assert.equal(rel, relationship, `seed ${i} produced a ${rel} relationship, outside ${catalogueCode}'s scope`);
    }
  });

  void test(`${family.familyId}: answer key matches an INDEPENDENTLY recomputed value`, () => {
    for (let i = 0; i < 30; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const theta = (params.givenAngleDegrees * Math.PI) / 180;
      let independentUnknown: number;
      if (relationship === "cos") {
        independentUnknown = params.knownSideRole === "hypotenuse" ? params.knownSideValue * Math.cos(theta) : params.knownSideValue / Math.cos(theta);
      } else {
        independentUnknown = params.knownSideRole === "adjacent" ? params.knownSideValue * Math.tan(theta) : params.knownSideValue / Math.tan(theta);
      }
      assert.ok(
        Math.abs(answerKey.unknownValue - independentUnknown) < 1e-9,
        `seed ${i}: family answer ${answerKey.unknownValue} vs. independent recomputation ${independentUnknown}`,
      );
    }
  });

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa all stay in sync`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    assert.ok(family.buildPromptDa(params).includes(String(params.givenAngleDegrees)));
    assert.ok(family.buildExplanationDa(params).length > 0);
    const hints = family.buildHintsDa(params);
    assert.ok(hints.length >= 1 && hints.every((h) => h.length > 0));
  });

  void test(`${family.familyId}: property — for ANY seed, the generator never produces an unsolvable or out-of-scope triangle`, () => {
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:${family.familyId}:${seed}`);
        const params = family.generateParams(rng, context);
        assert.deepEqual(family.validateParams(params), []);
      }),
      { numRuns: 200 },
    );
  });
}

// --- triangle-trig.choose-function.v1 — CategoricalField ---

void test("triangle-trig.choose-function.v1: claimed function always matches an independent correctRelationship lookup", () => {
  const context = getLessonContext("HF-MAT-C-17-11");
  const seenRelationships = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`choose-function-check:${i}`);
    const params = triangleTrigChooseFunctionFamily.generateParams(rng, context);
    const expectedRel = correctRelationship(params.knownRole, params.unknownRole);
    assert.ok(expectedRel, `seed ${i}: ${params.knownRole}/${params.unknownRole} should map to a relationship`);
    seenRelationships.add(expectedRel as string);
    const answerKey = triangleTrigChooseFunctionFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, RELATIONSHIP_NAME_DA[expectedRel as "sin" | "cos" | "tan"]);
    assert.ok(outcome.correct, `seed ${i}: expected "${RELATIONSHIP_NAME_DA[expectedRel as "sin" | "cos" | "tan"]}"`);
  }
  assert.ok(seenRelationships.size === 3, `expected all three relationships (sin/cos/tan) across 100 seeds, got ${[...seenRelationships]}`);
});

void test("triangle-trig.choose-function.v1: promptDa, explanationDa and hintsDa are all non-empty", () => {
  const context = getLessonContext("HF-MAT-C-17-11");
  const rng = createRng("sync-check:triangle-trig.choose-function.v1");
  const params = triangleTrigChooseFunctionFamily.generateParams(rng, context);
  assert.ok(triangleTrigChooseFunctionFamily.buildPromptDa(params).length > 0);
  assert.ok(triangleTrigChooseFunctionFamily.buildExplanationDa(params).length > 0);
  const hints = triangleTrigChooseFunctionFamily.buildHintsDa(params);
  assert.ok(hints.length >= 1 && hints.every((h) => h.length > 0));
});

void test("triangle-trig.choose-function.v1: boundaryParams cover all three role pairs", () => {
  const boundary = triangleTrigChooseFunctionFamily.boundaryParams?.() ?? [];
  assert.equal(boundary.length, 3);
  const relationships = new Set(boundary.map((p) => correctRelationship(p.knownRole, p.unknownRole)));
  assert.deepEqual(relationships, new Set(["sin", "cos", "tan"]));
});
