import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng, hashSeed } from "../src/lib/exercise-generation/rng";
import { triangleTaskSinFamily } from "../src/lib/exercise-generation/families/triangle-task";
import { linearEquationTwoStepFamily } from "../src/lib/exercise-generation/families/linear-equation";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { solveTriangleTask, correctRelationship } from "../src/lib/validation/triangle-task";
import { validateLinearEquationStep } from "../src/lib/validation/linear-equations";

void test("createRng: same seed reproduces the exact same sequence of draws", () => {
  const a = createRng("triangle-task.sin.right-triangle.v1:triangle-task-v1:HF-MAT-C-17-07:7");
  const b = createRng("triangle-task.sin.right-triangle.v1:triangle-task-v1:HF-MAT-C-17-07:7");
  const drawsA = Array.from({ length: 10 }, () => a());
  const drawsB = Array.from({ length: 10 }, () => b());
  assert.deepEqual(drawsA, drawsB);
});

void test("createRng: different seeds produce different sequences", () => {
  const a = createRng("seed-A");
  const b = createRng("seed-B");
  const drawsA = Array.from({ length: 5 }, () => a());
  const drawsB = Array.from({ length: 5 }, () => b());
  assert.notDeepEqual(drawsA, drawsB);
});

void test("hashSeed: deterministic for the same string, differs across distinct strings", () => {
  assert.equal(hashSeed("abc"), hashSeed("abc"));
  assert.notEqual(hashSeed("abc"), hashSeed("abd"));
});

const context = getLessonContext("HF-MAT-C-17-07");

void test("triangleTaskSinFamily: same seed reproduces an identical generated instance", () => {
  const seeds = ["1", "2", "42", "hello-world"];
  for (const seed of seeds) {
    const rngA = createRng(`${triangleTaskSinFamily.familyId}:${triangleTaskSinFamily.generatorVersion}:HF-MAT-C-17-07:${seed}`);
    const rngB = createRng(`${triangleTaskSinFamily.familyId}:${triangleTaskSinFamily.generatorVersion}:HF-MAT-C-17-07:${seed}`);
    const paramsA = triangleTaskSinFamily.generateParams(rngA, context);
    const paramsB = triangleTaskSinFamily.generateParams(rngB, context);
    assert.deepEqual(paramsA, paramsB, `seed ${seed} did not reproduce identically`);
  }
});

void test("triangleTaskSinFamily: 50 distinct seeds produce genuinely different instances, not a fixed set of one", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`${triangleTaskSinFamily.familyId}:${triangleTaskSinFamily.generatorVersion}:HF-MAT-C-17-07:${i}`);
    const params = triangleTaskSinFamily.generateParams(rng, context);
    seen.add(JSON.stringify(params));
  }
  // Not asserting all 50 are unique (the parameter space is intentionally
  // small and pedagogically bounded, so collisions are expected) — asserting
  // real diversity exists, which rules out a generator that silently always
  // returns the same single instance regardless of seed.
  assert.ok(seen.size >= 8, `expected real diversity across seeds, got only ${seen.size} distinct instances`);
});

void test("triangleTaskSinFamily: never generates outside this lesson's manuscript scope (sin only, never cos/tan)", () => {
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`scope-check:${i}`);
    const params = triangleTaskSinFamily.generateParams(rng, context);
    const relationship = correctRelationship(params.knownSideRole, params.unknownSideRole);
    assert.equal(relationship, "sin", `seed ${i} produced a ${relationship} relationship, outside HF-MAT-C-17-07's scope`);
  }
});

void test("triangleTaskSinFamily: answer key matches an INDEPENDENTLY recomputed value, not just the family's own solver", () => {
  // Per the explicit instruction not to validate a generator solely against
  // its own answer-generation function — this recomputes the unknown side
  // directly from raw trigonometry, duplicating none of solveTriangleTask's
  // code, as a genuine second, independent check.
  for (let i = 0; i < 30; i++) {
    const rng = createRng(`independent-check:${i}`);
    const params = triangleTaskSinFamily.generateParams(rng, context);
    const answerKey = triangleTaskSinFamily.buildAnswerKey(params);

    const theta = (params.givenAngleDegrees * Math.PI) / 180;
    const independentUnknown =
      params.knownSideRole === "hypotenuse"
        ? params.knownSideValue * Math.sin(theta) // hypotenuse known -> opposite unknown
        : params.knownSideValue / Math.sin(theta); // opposite known -> hypotenuse unknown

    assert.ok(
      Math.abs(answerKey.unknownValue - independentUnknown) < 1e-9,
      `seed ${i}: family answer ${answerKey.unknownValue} vs. independent recomputation ${independentUnknown}`,
    );
  }
});

void test("triangleTaskSinFamily: promptDa, explanationDa and hintsDa all stay in sync with the same generated params", () => {
  const rng = createRng("sync-check:1");
  const params = triangleTaskSinFamily.generateParams(rng, context);
  const prompt = triangleTaskSinFamily.buildPromptDa(params);
  const explanation = triangleTaskSinFamily.buildExplanationDa(params);
  const hints = triangleTaskSinFamily.buildHintsDa(params);

  assert.ok(prompt.includes(`${params.givenAngleDegrees}°`), "prompt should state the actual generated angle");
  assert.ok(prompt.includes(String(params.knownSideValue)), "prompt should state the actual generated known side value");
  assert.ok(explanation.length > 0, "explanation should be non-empty for a valid instance");
  assert.ok(hints.length >= 1 && hints.every((h) => h.length > 0), "every hint should be non-empty text");
});

void test("triangleTaskSinFamily: property — for ANY seed, the generator never produces an unsolvable or out-of-scope triangle", () => {
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:${seed}`);
      const params = triangleTaskSinFamily.generateParams(rng, context);
      const issues = triangleTaskSinFamily.validateParams(params);
      assert.deepEqual(issues, []);
      assert.ok(solveTriangleTask(params) !== null);
    }),
    { numRuns: 200 },
  );
});

const equationContext = getLessonContext("HF-MAT-C-05-06");

void test("linearEquationTwoStepFamily: same seed reproduces an identical generated instance", () => {
  for (const seed of ["1", "2", "42", "hello-world"]) {
    const rngA = createRng(`${linearEquationTwoStepFamily.familyId}:${linearEquationTwoStepFamily.generatorVersion}:HF-MAT-C-05-06:${seed}`);
    const rngB = createRng(`${linearEquationTwoStepFamily.familyId}:${linearEquationTwoStepFamily.generatorVersion}:HF-MAT-C-05-06:${seed}`);
    const a = linearEquationTwoStepFamily.generateParams(rngA, equationContext);
    const b = linearEquationTwoStepFamily.generateParams(rngB, equationContext);
    assert.deepEqual(a, b, `seed ${seed} did not reproduce identically`);
  }
});

void test("linearEquationTwoStepFamily: 50 distinct seeds produce genuine diversity", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`${linearEquationTwoStepFamily.familyId}:${linearEquationTwoStepFamily.generatorVersion}:HF-MAT-C-05-06:${i}`);
    seen.add(JSON.stringify(linearEquationTwoStepFamily.generateParams(rng, equationContext)));
  }
  assert.ok(seen.size >= 15, `expected real diversity across seeds, got only ${seen.size} distinct instances`);
});

void test("linearEquationTwoStepFamily: never generates outside this lesson's scope (|a| >= 2, b != 0, always two real moves)", () => {
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`scope-check:${i}`);
    const params = linearEquationTwoStepFamily.generateParams(rng, equationContext);
    assert.ok(Math.abs(params.a) >= 2, `seed ${i}: |a| < 2`);
    assert.notEqual(params.b, 0, `seed ${i}: b === 0`);
    assert.equal(params.c, params.a * params.solutionX + params.b);
  }
});

void test("linearEquationTwoStepFamily: the real step validator grades the exact correct solution as correct, an independently-computed wrong one as not", () => {
  for (let i = 0; i < 20; i++) {
    const rng = createRng(`grading-check:${i}`);
    const params = linearEquationTwoStepFamily.generateParams(rng, equationContext);
    const correct = validateLinearEquationStep({ studentStepLatex: `x=${params.solutionX}`, correctSolutionX: params.solutionX });
    assert.equal(correct.result, "correct");
    const wrong = validateLinearEquationStep({ studentStepLatex: `x=${params.solutionX + 1}`, correctSolutionX: params.solutionX });
    assert.notEqual(wrong.result, "correct");
  }
});

void test("linearEquationTwoStepFamily: promptDa and explanation reflect the actual generated numbers, and the explanation varies with the sign of a/b", () => {
  const rng = createRng("sync-check:1");
  const params = linearEquationTwoStepFamily.generateParams(rng, equationContext);
  const prompt = linearEquationTwoStepFamily.buildPromptDa(params);
  assert.ok(prompt.includes(`${params.a}x`));
  assert.ok(prompt.includes(String(params.c)));

  const positive = linearEquationTwoStepFamily.buildExplanationDa({ a: 3, b: 7, c: 22, solutionX: 5 });
  const negative = linearEquationTwoStepFamily.buildExplanationDa({ a: 4, b: -6, c: 10, solutionX: 4 });
  assert.match(positive, /trække 7 fra/);
  assert.match(negative, /lægge 6 til/);
  assert.notEqual(positive, negative);
});

void test("linearEquationTwoStepFamily: property — for ANY seed, the generator stays within this lesson's constraints", () => {
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property-eq:${seed}`);
      const params = linearEquationTwoStepFamily.generateParams(rng, equationContext);
      assert.deepEqual(linearEquationTwoStepFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});
