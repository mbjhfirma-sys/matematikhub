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
import { trigonometrySimilarTrianglesRatioFamily } from "../src/lib/exercise-generation/families/trigonometry-similar-triangles-ratio";
import { trigonometryIdentifySidesFamily } from "../src/lib/exercise-generation/families/trigonometry-identify-sides";
import { unitCirclePointCoordinatesFamily } from "../src/lib/exercise-generation/families/unit-circle-point-coordinates";
import { unitCircleReadCosineFamily } from "../src/lib/exercise-generation/families/unit-circle-read-cosine";
import { unitCircleReadSineFamily } from "../src/lib/exercise-generation/families/unit-circle-read-sine";
import { unitCircleTangentRatioFamily } from "../src/lib/exercise-generation/families/unit-circle-tangent-ratio";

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

// --- the 2026-12-12 7-family trigonometry/unit-circle/CAS-workflow batch ---
// (HF-MAT-C-17-01 through 17-06; HF-MAT-C-05-12's CAS-workflow family is
// tested separately in linear-equations-and-formulas.test.ts, its own
// chapter's test home.)

checkFamily(trigonometrySimilarTrianglesRatioFamily, (p) => Math.round(((p.opposite * p.scaleFactor) / (p.adjacent * p.scaleFactor)) * 100) / 100, 8);

checkFamily(unitCircleReadCosineFamily, (p) => Math.round(Math.cos((p.angleDegrees * Math.PI) / 180) * 100) / 100, 8);

checkFamily(unitCircleReadSineFamily, (p) => Math.round(Math.sin((p.angleDegrees * Math.PI) / 180) * 100) / 100, 8);

checkFamily(unitCircleTangentRatioFamily, (p) => Math.round(Math.tan((p.angleDegrees * Math.PI) / 180) * 100) / 100, 8);

void test("unit-circle.tangent-ratio.v1: angleDegrees always stays well clear of 90° (kept 10°-70°)", () => {
  const context = getLessonContext("HF-MAT-C-17-06");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`tangent-range-check:${i}`);
    const params = unitCircleTangentRatioFamily.generateParams(rng, context);
    assert.ok(params.angleDegrees >= 10 && params.angleDegrees <= 70, `angleDegrees ${params.angleDegrees} out of the restricted range`);
  }
});

void test("unit-circle.tangent-ratio.v1: explanationDa always states the tan(90°) is-undefined fact, regardless of the drawn angle", () => {
  const context = getLessonContext("HF-MAT-C-17-06");
  for (let i = 0; i < 20; i++) {
    const rng = createRng(`tangent-explanation-check:${i}`);
    const params = unitCircleTangentRatioFamily.generateParams(rng, context);
    const explanation = unitCircleTangentRatioFamily.buildExplanationDa(params);
    assert.match(explanation, /IKKE defineret/);
  }
});

// --- trigonometry.identify-sides.v1 — CategoricalField, pure side-naming ---

void test("trigonometry.identify-sides.v1: claimed letter always matches an independently derived side name", () => {
  const context = getLessonContext("HF-MAT-C-17-02");
  const vertices = ["A", "B", "C"] as const;
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`identify-sides-check:${i}`);
    const params = trigonometryIdentifySidesFamily.generateParams(rng, context);
    const answerKey = trigonometryIdentifySidesFamily.buildAnswerKey(params);
    let expected: string;
    if (params.askingFor === "hypotenuse") expected = params.rightAngleVertex.toLowerCase();
    else if (params.askingFor === "opposite") expected = params.chosenVertex.toLowerCase();
    else expected = vertices.filter((v) => v !== params.rightAngleVertex && v !== params.chosenVertex)[0].toLowerCase();
    assert.deepEqual(answerKey.accepted, [expected], `seed ${i}: ${JSON.stringify(params)}`);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct);
    // Case-insensitivity, matching right-triangle.identify-hypotenuse.v1's own precedent.
    assert.ok(gradeAnswerField(answerKey, expected.toUpperCase()).correct);
  }
});

void test("trigonometry.identify-sides.v1: manuscript's own trekant ABC (ret vinkel ved C) worked example", () => {
  // "I forhold til A: modstående=a, hosliggende=b, hypotenuse=c.
  //  I forhold til B: modstående=b, hosliggende=a, hypotenuse=c."
  const cases: ["A" | "B" | "C", "opposite" | "adjacent" | "hypotenuse", string][] = [
    ["A", "opposite", "a"],
    ["A", "adjacent", "b"],
    ["A", "hypotenuse", "c"],
    ["B", "opposite", "b"],
    ["B", "adjacent", "a"],
    ["B", "hypotenuse", "c"],
  ];
  for (const [chosenVertex, askingFor, expectedLetter] of cases) {
    const params = { rightAngleVertex: "C" as const, chosenVertex, askingFor };
    const answerKey = trigonometryIdentifySidesFamily.buildAnswerKey(params);
    assert.deepEqual(answerKey.accepted, [expectedLetter], JSON.stringify(params));
  }
});

// --- unit-circle.point-coordinates.v1 — OrderedListField of 2 decimals ---

void test("unit-circle.point-coordinates.v1: answer key is an order-sensitive [x,y] pair matching Math.cos/Math.sin directly", () => {
  const context = getLessonContext("HF-MAT-C-17-03");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`point-coordinates-check:${i}`);
    const params = unitCirclePointCoordinatesFamily.generateParams(rng, context);
    const answerKey = unitCirclePointCoordinatesFamily.buildAnswerKey(params);
    assert.equal(answerKey.kind, "ordered_list");
    assert.equal(answerKey.expected.length, 2);
    const liveX = Math.round(Math.cos((params.angleDegrees * Math.PI) / 180) * 100) / 100;
    const liveY = Math.round(Math.sin((params.angleDegrees * Math.PI) / 180) * 100) / 100;
    const outcome = gradeAnswerField(answerKey, [liveX, liveY]);
    assert.ok(outcome.correct, `seed ${i}: angle ${params.angleDegrees}° — [${liveX},${liveY}]`);
    // Order matters — swapping x and y must NOT grade as correct whenever they differ.
    if (Math.abs(liveX - liveY) > 0.02) {
      assert.ok(!gradeAnswerField(answerKey, [liveY, liveX]).correct, `seed ${i}: swapped [x,y] incorrectly accepted`);
    }
  }
});

void test("unit-circle.point-coordinates.v1: generateParams only ever draws one of the 5 textbook angles (0, 30, 45, 60, 90)", () => {
  const context = getLessonContext("HF-MAT-C-17-03");
  const seen = new Set<number>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`nice-angle-check:${i}`);
    const params = unitCirclePointCoordinatesFamily.generateParams(rng, context);
    seen.add(params.angleDegrees);
  }
  assert.deepEqual([...seen].sort((a, b) => a - b), [0, 30, 45, 60, 90]);
});

void test("unit-circle.point-coordinates.v1: boundaryParams cover exactly the 5 textbook angles, each passing its own referenceCheck", () => {
  const boundary = unitCirclePointCoordinatesFamily.boundaryParams?.() ?? [];
  assert.deepEqual(
    boundary.map((p) => p.angleDegrees).sort((a, b) => a - b),
    [0, 30, 45, 60, 90],
  );
  for (const params of boundary) {
    const answerKey = unitCirclePointCoordinatesFamily.buildAnswerKey(params);
    const outcome = unitCirclePointCoordinatesFamily.referenceCheck!(params, answerKey);
    assert.ok(outcome.ok, `angle ${params.angleDegrees}°: ${outcome.detail}`);
  }
});
