import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { similarTrianglesRecognizeFamily } from "../src/lib/exercise-generation/families/similar-triangles-recognize";
import { similarTrianglesCorrespondingSideFamily } from "../src/lib/exercise-generation/families/similar-triangles-corresponding-side";
import { similarTrianglesScaleFactorFamily } from "../src/lib/exercise-generation/families/similar-triangles-scale-factor";
import { similarTrianglesUnknownSideFamily } from "../src/lib/exercise-generation/families/similar-triangles-unknown-side";
import { similarTrianglesShadowHeightFamily } from "../src/lib/exercise-generation/families/similar-triangles-shadow-height";
import { similarTrianglesScalePerimeterAreaFamily } from "../src/lib/exercise-generation/families/similar-triangles-scale-perimeter-area";

/**
 * Chapter 15 ("Ensvinklede trekanter") — all 6 new families. Same
 * `checkFamily` harness as the other chapterNN test files (duplicated
 * locally, this repo's own established convention), extended to the 4
 * `DecimalField` families, plus dedicated tests for the 2
 * `CategoricalField` families that don't fit that harness's type.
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

checkFamily(similarTrianglesScaleFactorFamily, (p) => Math.round((p.valueTo / p.valueFrom) * 100) / 100, 10);

checkFamily(
  similarTrianglesUnknownSideFamily,
  (p) => {
    const k = p.knownPairTo / p.knownPairFrom;
    const raw = p.template === "find-to" ? p.thirdFrom * k : p.thirdTo / k;
    return Math.round(raw * 100) / 100;
  },
  10,
);

checkFamily(
  similarTrianglesShadowHeightFamily,
  (p) => Math.round(p.personHeight * (p.objectShadow / p.personShadow) * 10) / 10,
  10,
);

checkFamily(
  similarTrianglesScalePerimeterAreaFamily,
  (p) => {
    const power = p.quantity === "area" ? 2 : 1;
    const factor = p.k ** power;
    const raw = p.direction === "forward" ? p.givenValue * factor : p.givenValue / factor;
    return Math.round(raw * 100) / 100;
  },
  10,
);

// similar-triangles.recognize.v1 — CategoricalField, "ja"/"nej".
void test("similar-triangles.recognize.v1: classification always matches an independently recomputed angle-set comparison", () => {
  const context = getLessonContext("HF-MAT-C-15-01");
  const seenBoth = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`similar-recognize-check:${i}`);
    const params = similarTrianglesRecognizeFamily.generateParams(rng, context);
    const sorted1 = [params.angle1a, params.angle1b, 180 - params.angle1a - params.angle1b].sort((a, b) => a - b);
    const sorted2 = [params.angle2a, params.angle2b, 180 - params.angle2a - params.angle2b].sort((a, b) => a - b);
    const expected = JSON.stringify(sorted1) === JSON.stringify(sorted2) ? "ja" : "nej";
    seenBoth.add(expected);
    const answerKey = similarTrianglesRecognizeFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: ${JSON.stringify(params)} expected "${expected}"`);
  }
  assert.ok(seenBoth.size === 2, `expected both "ja" and "nej" to appear across 100 seeds, got ${[...seenBoth]}`);
});

// similar-triangles.corresponding-side.v1 — CategoricalField, order-insensitive endpoint pair.
void test("similar-triangles.corresponding-side.v1: the claimed corresponding side always matches an independent mapping lookup", () => {
  const context = getLessonContext("HF-MAT-C-15-02");
  const VERTICES_2 = ["D", "E", "F"] as const;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`corresponding-side-check:${i}`);
    const params = similarTrianglesCorrespondingSideFamily.generateParams(rng, context);
    const j = params.mapping[params.askIndex];
    const others = VERTICES_2.filter((_, idx) => idx !== j);
    const answerKey = similarTrianglesCorrespondingSideFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, `${others[0]}${others[1]}`);
    assert.ok(outcome.correct, `seed ${i}: ${JSON.stringify(params)} expected "${others[0]}${others[1]}"`);
  }
});
