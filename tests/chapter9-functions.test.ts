import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { gradePoint } from "../src/lib/math/point";
import { intersectLines, xIntercept } from "../src/components/math-board/graph-math";
import { coordinateSystemPlotPointFamily } from "../src/lib/exercise-generation/families/coordinate-system";
import { functionGraphConstructFamily } from "../src/lib/exercise-generation/families/function-graph-construct";
import { functionNotationEvaluateFamily, functionValuesEvaluateFamily } from "../src/lib/exercise-generation/families/function-evaluate";
import { functionTableCompleteFamily } from "../src/lib/exercise-generation/families/function-table";
import { functionGraphReadValueFamily, functionGraphFindInputFamily } from "../src/lib/exercise-generation/families/function-graph-read";
import { functionGraphInterceptsFamily } from "../src/lib/exercise-generation/families/function-graph-intercepts";
import { functionIntersectionFindPointFamily } from "../src/lib/exercise-generation/families/function-intersection";
import { functionModelDomainBoundaryFamily } from "../src/lib/exercise-generation/families/function-model-domain";

/**
 * Batch D, chapter 9 ("Funktionsforståelse") — 9 new families. Same
 * reproducibility/diversity/validity harness this project's other
 * numeric families already use, plus the point-answer variant for the
 * two draggable-point families, plus one targeted test per new
 * misconception hook.
 */

function checkNumericFamily<TParams>(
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
    for (const seed of ["1", "2", "42", "hello-world"]) {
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
    for (let i = 0; i < 80; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const outcome = gradeAnswerField(answerKey, independentValue(params));
      assert.ok(outcome.correct, `seed ${i}: independent value ${independentValue(params)} graded incorrect against ${JSON.stringify(answerKey)} (params: ${JSON.stringify(params)})`);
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

// HF-MAT-C-09-03
checkNumericFamily(functionNotationEvaluateFamily, (p) => p.a * p.inputX + p.b, 20);

// HF-MAT-C-09-05 / HF-MAT-C-09-10 (three shapes — independently recomputed per shape)
checkNumericFamily(
  functionValuesEvaluateFamily,
  (p) => (p.shape === "linear" ? p.a * p.inputX + p.b : p.shape === "quadratic" ? p.a * p.inputX ** 2 + p.c : p.perHour * p.inputX + p.startFee),
  20,
);

// HF-MAT-C-09-06
checkNumericFamily(functionTableCompleteFamily, (p) => p.a * p.xValues[p.blankIndex] + p.b, 15);

// HF-MAT-C-09-08
checkNumericFamily(functionGraphReadValueFamily, (p) => p.a * p.inputX + p.b, 15);

// HF-MAT-C-09-09 — recompute x algebraically from targetY, never reading solutionX.
checkNumericFamily(functionGraphFindInputFamily, (p) => (p.targetY - p.b) / p.a, 15);

// HF-MAT-C-09-11
checkNumericFamily(functionModelDomainBoundaryFamily, (p) => p.startAmount / p.ratePerUnit, 15);

void test("function-notation.evaluate.v1: buildMisconceptionFeedbackDa fires on forgetting the constant term (a*inputX alone)", () => {
  const catalogueCode = functionNotationEvaluateFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  let checked = 0;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`function-notation.evaluate.v1:misconception:${i}`);
    const params = functionNotationEvaluateFamily.generateParams(rng, context);
    if (params.b === 0) continue;
    checked++;
    const forgotConstant = params.a * params.inputX;
    assert.ok(functionNotationEvaluateFamily.buildMisconceptionFeedbackDa?.(params, forgotConstant), `expected a hit for ${JSON.stringify(params)}`);
    const correct = params.a * params.inputX + params.b;
    assert.equal(functionNotationEvaluateFamily.buildMisconceptionFeedbackDa?.(params, correct), undefined);
  }
  assert.ok(checked > 50);
});

void test("function-values.evaluate.v1: buildMisconceptionFeedbackDa fires on computing -x² instead of (-x)² for a negative quadratic input", () => {
  const catalogueCode = functionValuesEvaluateFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  let checked = 0;
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`function-values.evaluate.v1:misconception:${i}`);
    const params = functionValuesEvaluateFamily.generateParams(rng, context);
    if (params.shape !== "quadratic" || params.inputX >= 0) continue;
    const correct = params.a * params.inputX * params.inputX + params.c;
    const forgotParens = -params.a * params.inputX * params.inputX + params.c;
    if (forgotParens === correct) continue;
    checked++;
    assert.ok(functionValuesEvaluateFamily.buildMisconceptionFeedbackDa?.(params, forgotParens), `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(functionValuesEvaluateFamily.buildMisconceptionFeedbackDa?.(params, correct), undefined);
  }
  assert.ok(checked > 10, `only found ${checked} applicable (quadratic, negative-input) seeds in 300 tries`);
});

void test("function-graph.intercepts.v1: answer key matches an independently recomputed zero or y-intercept, per target", () => {
  const catalogueCode = functionGraphInterceptsFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  const seen = { zero: 0, y_intercept: 0 };
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`function-graph.intercepts.v1:seed:${i}`);
    const params = functionGraphInterceptsFamily.generateParams(rng, context);
    assert.deepEqual(functionGraphInterceptsFamily.validateParams(params), []);
    seen[params.target]++;
    const independent = params.target === "zero" ? -params.b / params.a : params.b;
    const outcome = gradeAnswerField(functionGraphInterceptsFamily.buildAnswerKey(params), independent);
    assert.ok(outcome.correct, `seed ${i}: ${JSON.stringify(params)}`);
  }
  assert.ok(seen.zero > 20 && seen.y_intercept > 20, `expected both targets represented, got ${JSON.stringify(seen)}`);
});

void test("function-graph.intercepts.v1: buildMisconceptionFeedbackDa fires on confusing the zero with the y-intercept (and vice versa)", () => {
  const catalogueCode = functionGraphInterceptsFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  let checked = 0;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`function-graph.intercepts.v1:misconception:${i}`);
    const params = functionGraphInterceptsFamily.generateParams(rng, context);
    const zero = xIntercept(params.a, params.b)!;
    if (zero === params.b) continue;
    checked++;
    const wrongValue = params.target === "zero" ? params.b : zero;
    const feedback = functionGraphInterceptsFamily.buildMisconceptionFeedbackDa?.(params, wrongValue);
    assert.ok(feedback, `expected a hit for ${JSON.stringify(params)}`);
    const correctValue = params.target === "zero" ? zero : params.b;
    assert.equal(functionGraphInterceptsFamily.buildMisconceptionFeedbackDa?.(params, correctValue), undefined);
  }
  assert.ok(checked > 50);
});

void test("function-intersection.find-point.v1: the stored intersection matches graph-math.ts's own intersectLines, and the answer key matches it", () => {
  const catalogueCode = functionIntersectionFindPointFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`function-intersection.find-point.v1:seed:${i}`);
    const params = functionIntersectionFindPointFamily.generateParams(rng, context);
    assert.deepEqual(functionIntersectionFindPointFamily.validateParams(params), []);
    const authoritative = intersectLines(params.a1, params.b1, params.a2, params.b2);
    assert.equal(authoritative.kind, "unique");
    if (authoritative.kind === "unique") {
      assert.ok(Math.abs(authoritative.x - params.solutionX) < 1e-9);
      assert.ok(Math.abs(authoritative.y - params.solutionY) < 1e-9);
    }
    const outcome = gradeAnswerField(functionIntersectionFindPointFamily.buildAnswerKey(params), params.solutionY);
    assert.ok(outcome.correct);
  }
});

void test("function-intersection.find-point.v1: buildMisconceptionFeedbackDa fires on re-answering with x instead of the shared y-value", () => {
  const catalogueCode = functionIntersectionFindPointFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  let checked = 0;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`function-intersection.find-point.v1:misconception:${i}`);
    const params = functionIntersectionFindPointFamily.generateParams(rng, context);
    if (params.solutionX === params.solutionY) continue;
    checked++;
    assert.ok(functionIntersectionFindPointFamily.buildMisconceptionFeedbackDa?.(params, params.solutionX));
    assert.equal(functionIntersectionFindPointFamily.buildMisconceptionFeedbackDa?.(params, params.solutionY), undefined);
  }
  assert.ok(checked > 50);
});

// --- Point-answer families (coordinate-system, function-graph.construct) ---

void test("coordinate-system.plot-point.v1: reproducible, diverse, valid, and the answer key accepts the exact target point via gradePoint", () => {
  const catalogueCode = coordinateSystemPlotPointFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  for (const seed of ["1", "2", "42"]) {
    const rngA = createRng(`${coordinateSystemPlotPointFamily.familyId}:${coordinateSystemPlotPointFamily.generatorVersion}:${catalogueCode}:${seed}`);
    const rngB = createRng(`${coordinateSystemPlotPointFamily.familyId}:${coordinateSystemPlotPointFamily.generatorVersion}:${catalogueCode}:${seed}`);
    assert.deepEqual(coordinateSystemPlotPointFamily.generateParams(rngA, context), coordinateSystemPlotPointFamily.generateParams(rngB, context));
  }
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`${coordinateSystemPlotPointFamily.familyId}:seed:${i}`);
    const params = coordinateSystemPlotPointFamily.generateParams(rng, context);
    assert.deepEqual(coordinateSystemPlotPointFamily.validateParams(params), []);
    seen.add(JSON.stringify(params));
    const answerKey = coordinateSystemPlotPointFamily.buildAnswerKey(params);
    assert.ok(gradePoint(answerKey, `${params.targetX},${params.targetY}`).correct);
  }
  assert.ok(seen.size >= 20);
});

void test("coordinate-system.plot-point.v1: buildMisconceptionFeedbackDa fires on swapped coordinates", () => {
  const catalogueCode = coordinateSystemPlotPointFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  let checked = 0;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`${coordinateSystemPlotPointFamily.familyId}:misconception:${i}`);
    const params = coordinateSystemPlotPointFamily.generateParams(rng, context);
    if (params.targetX === params.targetY) continue;
    checked++;
    const swapped = `${params.targetY},${params.targetX}`;
    assert.ok(coordinateSystemPlotPointFamily.buildMisconceptionFeedbackDa?.(params, swapped), `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(coordinateSystemPlotPointFamily.buildMisconceptionFeedbackDa?.(params, `${params.targetX},${params.targetY}`), undefined);
  }
  assert.ok(checked > 50);
});

void test("function-graph.construct.v1: reproducible, diverse, valid, and the answer key accepts (x, f(x)) via gradePoint", () => {
  const catalogueCode = functionGraphConstructFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`${functionGraphConstructFamily.familyId}:seed:${i}`);
    const params = functionGraphConstructFamily.generateParams(rng, context);
    assert.deepEqual(functionGraphConstructFamily.validateParams(params), []);
    seen.add(JSON.stringify(params));
    // Independently recompute f(targetX) rather than trusting params.targetY.
    const independentY = params.a * params.targetX + params.b;
    assert.equal(independentY, params.targetY);
    const answerKey = functionGraphConstructFamily.buildAnswerKey(params);
    assert.ok(gradePoint(answerKey, `${params.targetX},${independentY}`).correct);
  }
  assert.ok(seen.size >= 20);
});

void test("function-graph.construct.v1: buildMisconceptionFeedbackDa fires on placing (f(x), x) instead of (x, f(x))", () => {
  const catalogueCode = functionGraphConstructFamily.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);
  let checked = 0;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`${functionGraphConstructFamily.familyId}:misconception:${i}`);
    const params = functionGraphConstructFamily.generateParams(rng, context);
    if (params.targetX === params.targetY) continue;
    checked++;
    const swapped = `${params.targetY},${params.targetX}`;
    assert.ok(functionGraphConstructFamily.buildMisconceptionFeedbackDa?.(params, swapped), `expected a hit for ${JSON.stringify(params)}`);
  }
  assert.ok(checked > 50);
});
