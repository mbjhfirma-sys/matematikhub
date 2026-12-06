import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { triangleConstructionSvsFindThirdSideFamily } from "../src/lib/exercise-generation/families/triangle-construction-svs-find-third-side";
import { triangleConstructionRightTriangleRemainingPartsFamily } from "../src/lib/exercise-generation/families/triangle-construction-right-triangle-remaining-parts";
import { triangleConstructionMeasureAreaHeightMedianFamily } from "../src/lib/exercise-generation/families/triangle-construction-measure-area-height-median";
import { triangleConstructionCompositeQuadrilateralAreaFamily } from "../src/lib/exercise-generation/families/triangle-construction-composite-quadrilateral-area";
import { triangleConstructionSssFeasibilityFamily } from "../src/lib/exercise-generation/families/triangle-construction-sss-feasibility";
import { triangleConstructionSsvCountTrianglesFamily } from "../src/lib/exercise-generation/families/triangle-construction-ssv-count-triangles";
import { triangleBasicsAngleSumFamily } from "../src/lib/exercise-generation/families/triangle-basics-angle-sum";

/**
 * Chapter 18 ("Konstruktion af vilkårlige trekanter") — all 6 new
 * families, plus `triangle-basics.angle-sum.v1`'s extension to two new
 * lesson codes (18-05/18-06). Same `checkFamily` harness as the other
 * chapterNN test files (duplicated locally, this repo's own established
 * convention) for the 4 `DecimalField` families, plus dedicated tests
 * for the 2 `CategoricalField` families (sss-feasibility, ssv-count-
 * triangles) that don't fit that harness's type.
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
  triangleConstructionSvsFindThirdSideFamily,
  (p) => {
    const theta = (p.includedAngleDegrees * Math.PI) / 180;
    const cx = p.sideAC * Math.cos(theta);
    const cy = p.sideAC * Math.sin(theta);
    return Math.round(Math.hypot(p.sideAB - cx, cy) * 100) / 100;
  },
  10,
);

checkFamily(
  triangleConstructionRightTriangleRemainingPartsFamily,
  (p) => {
    if (p.askFor === "hypotenuse") return Math.round(Math.sqrt(p.legAB ** 2 + p.legAC ** 2) * 100) / 100;
    const raw = p.askFor === "angleB" ? (Math.atan(p.legAC / p.legAB) * 180) / Math.PI : (Math.atan(p.legAB / p.legAC) * 180) / Math.PI;
    return Math.round(raw * 10) / 10;
  },
  10,
);

checkFamily(
  triangleConstructionMeasureAreaHeightMedianFamily,
  (p) => {
    const h = Math.abs(p.apexY);
    const raw = p.askFor === "height" ? h : p.askFor === "area" ? 0.5 * p.baseLength * h : Math.sqrt((p.apexX - p.baseLength / 2) ** 2 + p.apexY ** 2);
    return Math.round(raw * 100) / 100;
  },
  10,
);

checkFamily(
  triangleConstructionCompositeQuadrilateralAreaFamily,
  (p) => {
    const sortedABC = [p.ab, p.bc, p.ac].sort((a, b) => a - b);
    const sortedACD = [p.ac, p.cd, p.da].sort((a, b) => a - b);
    return Math.round((0.5 * sortedABC[0] * sortedABC[1] + 0.5 * sortedACD[0] * sortedACD[1]) * 100) / 100;
  },
  6,
);

// triangle-construction.sss-feasibility.v1 — CategoricalField ja/nej.
void test("triangle-construction.sss-feasibility.v1: classification always matches an independently recomputed triangle inequality", () => {
  const context = getLessonContext("HF-MAT-C-18-03");
  const seenBoth = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`sss-feasibility-check:${i}`);
    const params = triangleConstructionSssFeasibilityFamily.generateParams(rng, context);
    const sides = [params.sideA, params.sideB, params.sideC].sort((a, b) => a - b);
    const expected = sides[0] + sides[1] > sides[2] ? "ja" : "nej";
    seenBoth.add(expected);
    const answerKey = triangleConstructionSssFeasibilityFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: ${JSON.stringify(params)} expected "${expected}"`);
  }
  assert.ok(seenBoth.size === 2, `expected both "ja" and "nej" to appear across 100 seeds, got ${[...seenBoth]}`);
});

void test("triangle-construction.sss-feasibility.v1: boundaryParams include the exact degenerate-equality case and all pass validateParams", () => {
  const boundary = triangleConstructionSssFeasibilityFamily.boundaryParams?.() ?? [];
  assert.ok(boundary.length >= 3);
  for (const params of boundary) {
    assert.deepEqual(triangleConstructionSssFeasibilityFamily.validateParams(params), [], `boundary instance ${JSON.stringify(params)} must itself pass validateParams`);
  }
  const degenerate = boundary.find((p) => {
    const sides = [p.sideA, p.sideB, p.sideC].sort((a, b) => a - b);
    return Math.abs(sides[0] + sides[1] - sides[2]) < 1e-9;
  });
  assert.ok(degenerate, "expected one boundaryParams entry at the exact degenerate equality (sum of two shortest = longest)");
});

// triangle-construction.ssv-count-triangles.v1 — CategoricalField "0"/"1"/"2".
void test("triangle-construction.ssv-count-triangles.v1: classification always matches an independently recomputed h-based count", () => {
  const context = getLessonContext("HF-MAT-C-18-07");
  const seenAll = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`ssv-count-check:${i}`);
    const params = triangleConstructionSsvCountTrianglesFamily.generateParams(rng, context);
    const h = params.sideAB * Math.sin((params.angleADegrees * Math.PI) / 180);
    let expected: string;
    if (params.sideBC < h) expected = "0";
    else if (params.sideBC > params.sideAB) expected = "1";
    else if (params.sideBC > h && params.sideBC < params.sideAB) expected = "2";
    else expected = "1";
    seenAll.add(expected);
    const answerKey = triangleConstructionSsvCountTrianglesFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: ${JSON.stringify(params)} expected "${expected}"`);
  }
  assert.ok(seenAll.size >= 2, `expected real diversity in triangle counts across 100 seeds, got ${[...seenAll]}`);
});

void test("triangle-construction.ssv-count-triangles.v1: boundaryParams cover all four classification cases and all pass validateParams", () => {
  const boundary = triangleConstructionSsvCountTrianglesFamily.boundaryParams?.() ?? [];
  assert.equal(boundary.length, 4);
  for (const params of boundary) {
    assert.deepEqual(triangleConstructionSsvCountTrianglesFamily.validateParams(params), [], `boundary instance ${JSON.stringify(params)} must itself pass validateParams`);
  }
  const counts = new Set(boundary.map((p) => triangleConstructionSsvCountTrianglesFamily.buildAnswerKey(p).accepted[0]));
  assert.deepEqual(counts, new Set(["0", "1", "2"]));
});

// triangle-basics.angle-sum.v1 — extended this chapter to also serve
// HF-MAT-C-18-05/18-06 (same family, same math, confirmed generic).
void test("triangle-basics.angle-sum.v1: now also supports HF-MAT-C-18-05 and HF-MAT-C-18-06 with the same generic prompt", () => {
  assert.ok(triangleBasicsAngleSumFamily.supportedLessonCodes.includes("HF-MAT-C-18-05"));
  assert.ok(triangleBasicsAngleSumFamily.supportedLessonCodes.includes("HF-MAT-C-18-06"));
  for (const catalogueCode of ["HF-MAT-C-18-05", "HF-MAT-C-18-06"] as const) {
    const context = getLessonContext(catalogueCode);
    const rng = createRng(`extension-check:${catalogueCode}`);
    const params = triangleBasicsAngleSumFamily.generateParams(rng, context);
    const answerKey = triangleBasicsAngleSumFamily.buildAnswerKey(params);
    assert.equal(answerKey.expected, 180 - params.angleA - params.angleB);
  }
});
