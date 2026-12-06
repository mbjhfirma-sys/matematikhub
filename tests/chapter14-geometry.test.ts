import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { geometryBasicsLinesRelationshipFamily } from "../src/lib/exercise-generation/families/geometry-basics-lines-relationship";
import { angleBasicsClassifyFamily } from "../src/lib/exercise-generation/families/angle-basics-classify";
import { triangleBasicsOppositeSideOrAngleFamily } from "../src/lib/exercise-generation/families/triangle-basics-opposite-side-or-angle";
import { triangleTypesClassifyFamily, classifyByAngles, classifyBySides } from "../src/lib/exercise-generation/families/triangle-types-classify";
import { triangleBasicsAngleSumFamily } from "../src/lib/exercise-generation/families/triangle-basics-angle-sum";
import { triangleBasicsPerimeterFamily } from "../src/lib/exercise-generation/families/triangle-basics-perimeter";
import { triangleBasicsAreaAndHeightFamily } from "../src/lib/exercise-generation/families/triangle-basics-area-and-height";
import { triangleBasicsMedianLengthFamily } from "../src/lib/exercise-generation/families/triangle-basics-median-length";
import { triangleBasicsAngleBisectorFamily } from "../src/lib/exercise-generation/families/triangle-basics-angle-bisector";
import { triangleBasicsPerpendicularBisectorDistanceFamily } from "../src/lib/exercise-generation/families/triangle-basics-perpendicular-bisector-distance";
import { circleBasicsAreaAndCircumferenceFamily } from "../src/lib/exercise-generation/families/circle-basics-area-and-circumference";
import { quadrilateralBasicsAreaFamily } from "../src/lib/exercise-generation/families/quadrilateral-basics-area";
import { solidBasicsVolumeAndSurfaceAreaFamily } from "../src/lib/exercise-generation/families/solid-basics-volume-and-surface-area";

/**
 * Chapter 14 ("Grundlæggende geometri") — all 13 new families. Same
 * `checkFamily` harness as the other chapterNN test files (duplicated
 * locally, this repo's own established convention), extended to the 9
 * `DecimalField` families (several with multiple templates, same
 * union-aware `independentValue` pattern chapter 13's own test already
 * used), plus dedicated tests for the 4 `CategoricalField` families that
 * don't fit that harness's type.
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

checkFamily(triangleBasicsAngleSumFamily, (p) => 180 - p.angleA - p.angleB, 10);

checkFamily(
  triangleBasicsPerimeterFamily,
  (p) => (p.template === "find-perimeter" ? p.sideA + p.sideB + p.sideC : p.perimeter - p.knownSide1 - p.knownSide2),
  10,
);

checkFamily(
  triangleBasicsAreaAndHeightFamily,
  (p) => (p.template === "find-area" ? (p.g * p.h) / 2 : (2 * p.areaT) / p.g),
  10,
);

checkFamily(
  triangleBasicsMedianLengthFamily,
  (p) => {
    const mx = p.bx / 2;
    return Math.round(Math.sqrt((p.ax - mx) ** 2 + p.ay ** 2) * 100) / 100;
  },
  10,
);

checkFamily(triangleBasicsAngleBisectorFamily, (p) => p.angleDegrees / 2, 10);

checkFamily(
  triangleBasicsPerpendicularBisectorDistanceFamily,
  (p) => {
    const half = p.segmentLength / 2;
    return Math.round(Math.sqrt(half * half + p.heightAboveMidpoint ** 2) * 100) / 100;
  },
  10,
);

checkFamily(
  circleBasicsAreaAndCircumferenceFamily,
  (p) => {
    const r = p.givenAs === "radius" ? p.value : p.value / 2;
    const v = p.template === "area" ? Math.PI * r * r : 2 * Math.PI * r;
    return Math.round(v * 100) / 100;
  },
  10,
);

checkFamily(quadrilateralBasicsAreaFamily, (p) => (p.template === "parallelogram" ? p.g * p.h : 0.5 * p.h * (p.a + p.b)), 10);

checkFamily(
  solidBasicsVolumeAndSurfaceAreaFamily,
  (p) => {
    let raw: number;
    switch (p.template) {
      case "cylinder-volume":
        raw = Math.PI * p.r * p.r * p.h;
        break;
      case "cylinder-curved-surface":
        raw = 2 * Math.PI * p.r * p.h;
        break;
      case "cone-volume":
        raw = (1 / 3) * Math.PI * p.r * p.r * p.h;
        break;
      case "cone-curved-surface":
        raw = Math.PI * p.r * p.s;
        break;
      case "sphere-volume":
        raw = (4 / 3) * Math.PI * p.r ** 3;
        break;
      case "sphere-surface":
        raw = 4 * Math.PI * p.r * p.r;
        break;
    }
    return Math.round(raw * 10) / 10;
  },
  10,
);

// geometry-basics.lines-relationship.v1 — CategoricalField.
void test("geometry-basics.lines-relationship.v1: classification always matches an independently recomputed 90°-equality check", () => {
  const context = getLessonContext("HF-MAT-C-14-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`lines-relationship-check:${i}`);
    const params = geometryBasicsLinesRelationshipFamily.generateParams(rng, context);
    const expected = params.angleDegrees === 90 ? "vinkelrette" : "ikke vinkelrette";
    const answerKey = geometryBasicsLinesRelationshipFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: angleDegrees=${params.angleDegrees} expected "${expected}"`);
  }
});

// angle-basics.classify.v1 — CategoricalField, 4-way.
void test("angle-basics.classify.v1: classification always matches an independently recomputed spids/ret/stump/lige judgment", () => {
  const context = getLessonContext("HF-MAT-C-14-02");
  const seenClasses = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`angle-classify-check:${i}`);
    const params = angleBasicsClassifyFamily.generateParams(rng, context);
    const expected = params.angleDegrees === 180 ? "lige" : params.angleDegrees === 90 ? "ret" : params.angleDegrees < 90 ? "spids" : "stump";
    seenClasses.add(expected);
    const answerKey = angleBasicsClassifyFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: angleDegrees=${params.angleDegrees} expected "${expected}"`);
  }
  assert.ok(seenClasses.size === 4, `expected all 4 angle classes to appear across 100 seeds, got ${[...seenClasses]}`);
});

// triangle-basics.opposite-side-or-angle.v1 — CategoricalField, 3-way.
void test("triangle-basics.opposite-side-or-angle.v1: the claimed opposite vertex always matches an independent endpoint-exclusion check", () => {
  const context = getLessonContext("HF-MAT-C-14-03");
  const ENDPOINTS: Record<"A" | "B" | "C", readonly [string, string]> = { A: ["B", "C"], B: ["A", "C"], C: ["A", "B"] };
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`opposite-side-check:${i}`);
    const params = triangleBasicsOppositeSideOrAngleFamily.generateParams(rng, context);
    const [e1, e2] = ENDPOINTS[params.oppositeVertex];
    const expected = (["A", "B", "C"] as const).find((v) => v !== e1 && v !== e2);
    const answerKey = triangleBasicsOppositeSideOrAngleFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected as string);
    assert.ok(outcome.correct, `seed ${i}: side ${e1}${e2} expected opposite vertex "${expected}"`);
  }
});

// triangle-types.classify.v1 — CategoricalField, 2 templates.
void test("triangle-types.classify.v1 (by-angles): classification always matches classifyByAngles independently", () => {
  const context = getLessonContext("HF-MAT-C-14-04");
  let checkedByAngles = 0;
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`triangle-types-check:${i}`);
    const params = triangleTypesClassifyFamily.generateParams(rng, context);
    if (params.template !== "by-angles") continue;
    checkedByAngles++;
    const expected = classifyByAngles(params.angleA, params.angleB, params.angleC);
    const answerKey = triangleTypesClassifyFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: angles ${params.angleA},${params.angleB},${params.angleC} expected "${expected}"`);
  }
  assert.ok(checkedByAngles >= 20, `expected at least 20 by-angles instances across 200 seeds, got ${checkedByAngles}`);
});

void test("triangle-types.classify.v1 (by-sides): classification always matches classifyBySides independently", () => {
  const context = getLessonContext("HF-MAT-C-14-04");
  let checkedBySides = 0;
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`triangle-types-check:${i}`);
    const params = triangleTypesClassifyFamily.generateParams(rng, context);
    if (params.template !== "by-sides") continue;
    checkedBySides++;
    const expected = classifyBySides(params.sideA, params.sideB, params.sideC);
    const answerKey = triangleTypesClassifyFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: sides ${params.sideA},${params.sideB},${params.sideC} expected "${expected}"`);
  }
  assert.ok(checkedBySides >= 20, `expected at least 20 by-sides instances across 200 seeds, got ${checkedBySides}`);
});

// quadrilateral-basics.area.v1 — dedicated misconception-hook test (the
// slant-side-instead-of-height mistake the manuscript itself names).
void test('quadrilateral-basics.area.v1: the slant-side misconception hook fires when a student\'s answer matches "slantSide·g" instead of "h·g"', () => {
  const context = getLessonContext("HF-MAT-C-14-14");
  let checkedARealCase = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`quad-misconception-check:${i}`);
    const params = quadrilateralBasicsAreaFamily.generateParams(rng, context);
    if (params.template !== "parallelogram") continue;
    const wrongAnswer = params.slantSide * params.g;
    const correctAnswer = params.h * params.g;
    if (Math.abs(wrongAnswer - correctAnswer) < 0.5) continue; // skip the rare case where they'd coincide
    const feedback = quadrilateralBasicsAreaFamily.buildMisconceptionFeedbackDa?.(params, wrongAnswer);
    assert.ok(feedback && feedback.length > 0, `expected the slant-side misconception for params ${JSON.stringify(params)}`);
    checkedARealCase = true;
  }
  assert.ok(checkedARealCase, "no seed in this range produced a checkable parallelogram instance");
});
