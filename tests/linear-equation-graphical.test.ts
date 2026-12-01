import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { linearEquationGraphicalSolveFamily } from "../src/lib/exercise-generation/families/linear-equation-graphical";
import { intersectLines } from "../src/components/math-board/graph-math";

/**
 * Directive G item 2's first family built on the shared graph engine.
 * Same reproducibility/diversity/validity/independent-value harness this
 * project's other numeric families already use, plus two checks specific
 * to this family: every generated instance's stored intersection must
 * match `graph-math.ts`'s own authoritative `intersectLines` (never a
 * number this family invented independently of the shared engine), and
 * the misconception hook for "answered with y instead of x."
 */

const family = linearEquationGraphicalSolveFamily;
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
  assert.ok(seen.size >= 30, `expected at least 30 distinct instances, got ${seen.size}`);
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

void test(`${family.familyId}: the stored intersection always matches graph-math.ts's own authoritative intersectLines — never an independently invented number`, () => {
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`intersection-check:${family.familyId}:${i}`);
    const params = family.generateParams(rng, context);
    const authoritative = intersectLines(params.a1, params.b1, params.a2, params.b2);
    assert.equal(authoritative.kind, "unique");
    if (authoritative.kind === "unique") {
      // Math.abs(), not ===: 0/-n legitimately rounds to -0 in IEEE754,
      // which is mathematically equal to 0 but fails strict/Object.is
      // equality — the same tolerance validateParams itself already uses.
      assert.ok(Math.abs(authoritative.x - params.solutionX) < 1e-9);
      assert.ok(Math.abs(authoritative.y - params.solutionY) < 1e-9);
    }
  }
});

void test(`${family.familyId}: answer key matches an independently recomputed value (solving a1*x+b1=a2*x+b2 algebraically, not reading solutionX)`, () => {
  for (let i = 0; i < 80; i++) {
    const rng = createRng(`independent-check:${family.familyId}:${i}`);
    const params = family.generateParams(rng, context);
    const independentX = (params.b2 - params.b1) / (params.a1 - params.a2);
    const answerKey = family.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, independentX);
    assert.ok(outcome.correct, `seed ${i}: independent x ${independentX} graded incorrect against ${JSON.stringify(answerKey)}`);
  }
});

void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty`, () => {
  const rng = createRng(`sync-check:${family.familyId}`);
  const params = family.generateParams(rng, context);
  assert.ok(family.buildPromptDa(params).length > 0);
  assert.ok(family.buildExplanationDa(params).length > 0);
  assert.ok(family.buildHintsDa(params).every((h) => h.length > 0) && family.buildHintsDa(params).length >= 1);
});

void test(`${family.familyId}: buildMisconceptionFeedbackDa fires when the submission matches the intersection's y-value instead of x, and never on the correct answer`, () => {
  let checked = 0;
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`misconception-check:${family.familyId}:${i}`);
    const params = family.generateParams(rng, context);
    if (params.solutionX === params.solutionY) continue; // genuinely indistinguishable for this instance
    checked++;
    const feedback = family.buildMisconceptionFeedbackDa?.(params, params.solutionY);
    assert.ok(feedback, `expected a hit for ${JSON.stringify(params)}`);
    assert.equal(family.buildMisconceptionFeedbackDa?.(params, params.solutionX), undefined);
  }
  assert.ok(checked > 100);
});
