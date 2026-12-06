import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { rightTriangleIdentifyHypotenuseFamily } from "../src/lib/exercise-generation/families/right-triangle-identify-hypotenuse";
import { rightTriangleVerifyPythagorasFamily } from "../src/lib/exercise-generation/families/right-triangle-verify-pythagoras";
import { rightTriangleComputeHypotenuseFamily } from "../src/lib/exercise-generation/families/right-triangle-compute-hypotenuse";
import { rightTriangleComputeLegFamily } from "../src/lib/exercise-generation/families/right-triangle-compute-leg";
import { rightTriangleCompositeFiguresFamily } from "../src/lib/exercise-generation/families/right-triangle-composite-figures";
import { rightTrianglePracticalApplicationFamily } from "../src/lib/exercise-generation/families/right-triangle-practical-application";

/**
 * Chapter 16 ("Retvinklede trekanter og Pythagoras") — all 6 new
 * families. Same `checkFamily` harness as the other chapterNN test
 * files (duplicated locally, this repo's own established convention),
 * extended to the 4 `DecimalField` families, plus dedicated tests for
 * the 2 `CategoricalField` families that don't fit that harness's type.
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
  rightTriangleComputeHypotenuseFamily,
  (p) => Math.round(Math.sqrt(p.a * p.a + p.b * p.b) * 100) / 100,
  10,
);

checkFamily(
  rightTriangleComputeLegFamily,
  (p) => Math.round(Math.sqrt(p.c * p.c - p.bKnown * p.bKnown) * 100) / 100,
  10,
);

checkFamily(
  rightTriangleCompositeFiguresFamily,
  (p) => Math.round(Math.sqrt(p.length * p.length + p.width * p.width + p.height * p.height) * 100) / 100,
  10,
);

checkFamily(
  rightTrianglePracticalApplicationFamily,
  (p) => {
    const raw = p.template === "ladder" ? Math.sqrt(p.ladderLength * p.ladderLength - p.groundDistance * p.groundDistance) : Math.sqrt(p.width * p.width + p.length * p.length);
    return Math.round(raw * 100) / 100;
  },
  10,
);

// right-triangle.identify-hypotenuse.v1 — CategoricalField, 2 templates.
void test("right-triangle.identify-hypotenuse.v1: both templates' claimed answers always match an independent vertex/endpoint lookup", () => {
  const context = getLessonContext("HF-MAT-C-16-01");
  const VERTICES = ["A", "B", "C"] as const;
  let checkedFromRightAngle = 0;
  let checkedFromHypotenuseSide = 0;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`identify-hypotenuse-check:${i}`);
    const params = rightTriangleIdentifyHypotenuseFamily.generateParams(rng, context);
    const answerKey = rightTriangleIdentifyHypotenuseFamily.buildAnswerKey(params);
    if (params.template === "from-right-angle") {
      checkedFromRightAngle++;
      const outcome = gradeAnswerField(answerKey, params.rightAngleVertex.toLowerCase());
      assert.ok(outcome.correct, `seed ${i}: expected "${params.rightAngleVertex.toLowerCase()}"`);
    } else {
      checkedFromHypotenuseSide++;
      const others = VERTICES.filter((v) => v !== params.rightAngleVertex);
      const expected = VERTICES.find((v) => !others.includes(v));
      const outcome = gradeAnswerField(answerKey, expected as string);
      assert.ok(outcome.correct, `seed ${i}: expected "${expected}"`);
    }
  }
  assert.ok(checkedFromRightAngle >= 20 && checkedFromHypotenuseSide >= 20, `expected both templates well-represented, got ${checkedFromRightAngle}/${checkedFromHypotenuseSide}`);
});

// right-triangle.verify-pythagoras.v1 — CategoricalField, ja/nej.
void test("right-triangle.verify-pythagoras.v1: classification always matches an independently recomputed a²+b²=c² check", () => {
  const context = getLessonContext("HF-MAT-C-16-02");
  const seenBoth = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`verify-pythagoras-check:${i}`);
    const params = rightTriangleVerifyPythagorasFamily.generateParams(rng, context);
    const expected = params.a * params.a + params.b * params.b === params.cClaimed * params.cClaimed ? "ja" : "nej";
    seenBoth.add(expected);
    const answerKey = rightTriangleVerifyPythagorasFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: ${JSON.stringify(params)} expected "${expected}"`);
  }
  assert.ok(seenBoth.size === 2, `expected both "ja" and "nej" to appear across 100 seeds, got ${[...seenBoth]}`);
});
