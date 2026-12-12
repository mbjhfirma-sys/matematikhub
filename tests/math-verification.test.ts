import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyFamilyMathematics } from "../src/lib/exercise-generation/quality/math-verification";
import { listFamilies } from "../src/lib/exercise-generation/registry";
import { registerAllFamilies } from "../src/lib/exercise-generation/families/index";
import type { ExerciseFamilyDefinition } from "../src/lib/exercise-generation/types";

registerAllFamilies();

// A minimal, valid family used as the baseline for the negative tests below
// — each negative test starts from this and breaks exactly one thing, so a
// failure can only be attributed to the thing that was actually broken.
function makeFamily(overrides: Partial<ExerciseFamilyDefinition<{ a: number; b: number }, unknown>> = {}): ExerciseFamilyDefinition<unknown, unknown> {
  const base: ExerciseFamilyDefinition<{ a: number; b: number }, unknown> = {
    familyId: "fake.test-family.v1",
    generatorVersion: "v1",
    supportedLessonCodes: ["HF-MAT-C-01-01"],
    requiredConcepts: [],
    initialStage: "answer",
    generateParams: (rng) => ({ a: Math.floor(rng() * 10), b: Math.floor(rng() * 10) }),
    validateParams: () => [],
    buildPromptDa: (p) => `Beregn ${p.a} + ${p.b}`,
    buildAnswerKey: (p) => ({ kind: "decimal", expected: p.a + p.b, decimalPlaces: 0, absoluteTolerance: 1e-9 }),
    buildExplanationDa: (p) => `Svaret er ${p.a + p.b}`,
    buildHintsDa: () => ["Læg tallene sammen."],
    pedagogicalPurpose: ["independent_practice"],
  };
  return { ...base, ...overrides } as ExerciseFamilyDefinition<unknown, unknown>;
}

void test("verifyFamilyMathematics: a well-formed family passes with no issues", () => {
  const result = verifyFamilyMathematics(makeFamily());
  assert.equal(result.passed, true);
  assert.deepEqual(result.issues, []);
  assert.ok(result.samplesChecked > 0);
});

void test("verifyFamilyMathematics: catches generateParams throwing", () => {
  const result = verifyFamilyMathematics(
    makeFamily({
      generateParams: () => {
        throw new Error("boom");
      },
    }),
  );
  assert.equal(result.passed, false);
  assert.ok(result.issues.every((i) => i.stage === "generateParams"));
});

void test("verifyFamilyMathematics: catches validateParams rejecting what generateParams produced", () => {
  const result = verifyFamilyMathematics(makeFamily({ validateParams: () => ["always invalid, for this test"] }));
  assert.equal(result.passed, false);
  assert.ok(result.issues.every((i) => i.stage === "validateParams"));
});

void test("verifyFamilyMathematics: catches a leaked undefined/NaN token in Danish text", () => {
  const result = verifyFamilyMathematics(makeFamily({ buildExplanationDa: (p) => `Svaret er ${(p as { c?: number }).c}` }));
  assert.equal(result.passed, false);
  assert.ok(result.issues.some((i) => i.stage === "textQuality" && i.detail.includes("undefined")));
});

void test("verifyFamilyMathematics: catches an empty hints array", () => {
  const result = verifyFamilyMathematics(makeFamily({ buildHintsDa: () => [] }));
  assert.equal(result.passed, false);
  assert.ok(result.issues.some((i) => i.stage === "textQuality" && i.detail.includes("hintsDa is empty")));
});

void test("verifyFamilyMathematics: catches a grader with a tolerance so loose it accepts a wrong answer", () => {
  const result = verifyFamilyMathematics(
    makeFamily({ buildAnswerKey: (p) => ({ kind: "decimal", expected: p.a + p.b, decimalPlaces: 0, absoluteTolerance: 999999 }) }),
  );
  assert.equal(result.passed, false);
  assert.ok(result.issues.every((i) => i.stage === "graderSoundness"));
});

void test("verifyFamilyMathematics: every CURRENTLY REGISTERED family passes (subscription-based QA directive §3: discovered dynamically via the registry itself, not a fixed snapshot that would silently stop covering new families)", () => {
  const failures: string[] = [];
  for (const family of listFamilies()) {
    const result = verifyFamilyMathematics(family);
    if (!result.passed) failures.push(`${family.familyId}: ${result.issues.length} issue(s), e.g. ${JSON.stringify(result.issues[0])}`);
  }
  assert.deepEqual(failures, []);
});

void test("verifyFamilyMathematics: independent-reference-check coverage is recorded honestly, never silently implied", () => {
  const withCheck: string[] = [];
  const withoutCheck: string[] = [];
  for (const family of listFamilies()) {
    const result = verifyFamilyMathematics(family);
    (result.hasIndependentReferenceCheck ? withCheck : withoutCheck).push(family.familyId);
  }
  // A living fact about current coverage, not a target this test enforces
  // either way — it exists so a future reader can see the real number
  // directly from a test run instead of trusting a stale doc comment.
  assert.ok(withCheck.length > 0, "at least one family should have a referenceCheck wired up by now");
  assert.ok(withoutCheck.length + withCheck.length === listFamilies().length);
});

void test("verifyFamilyMathematics: a deliberately WRONG answer key is caught by an independent referenceCheck, not waved through by structural checks alone", () => {
  // This is the regression test the directive explicitly asks for: proof
  // that the strengthened gate can actually detect "the generator
  // produces an incorrect answer key" — something NONE of the purely
  // structural checks (validateParams, text leaks, grader soundness) can
  // ever catch on their own, since they only check the family's output is
  // well-formed and self-consistent, never that it's the mathematically
  // correct value.
  const wrongFamily = makeFamily({
    buildAnswerKey: (p) => ({ kind: "decimal", expected: p.a + p.b + 1, decimalPlaces: 0, absoluteTolerance: 1e-9 }), // deliberately off by one
    referenceCheck: (p, answerKey) => {
      const key = answerKey as { expected: number };
      return key.expected === p.a + p.b ? { ok: true } : { ok: false, detail: `independent recomputation gives ${p.a + p.b}, answer key has ${key.expected}` };
    },
  });
  const result = verifyFamilyMathematics(wrongFamily);
  assert.equal(result.passed, false);
  assert.ok(result.issues.some((i) => i.stage === "independentVerification"));
  assert.equal(result.hasIndependentReferenceCheck, true);
});

void test("verifyFamilyMathematics: catches a family whose own correct answer is rejected by its own grading precision (the independent-audit's decimal-grading-defect check, 2026-12-12)", () => {
  // Deliberately mismatched: the family forgot to round its own `expected`
  // to the `decimalPlaces` it declares (a real, easy-to-make mistake —
  // e.g. storing a raw division result instead of its rounded display
  // value) while declaring `strictPrecision: true` (the exact mode the
  // directive on `DecimalField.strictPrecision` warns is "actively wrong"
  // to combine with over-precise input). A real student who computes the
  // true value and types it exactly, as the family's own `expected` IS,
  // gets rejected for "too many decimals" — reproducing exactly the class
  // of bug this check was added to catch. None of the OTHER structural
  // checks (validateParams, text leaks, grader-rejects-a-wrong-answer) can
  // ever catch this, since the family is internally self-consistent in
  // every other respect.
  const mismatched = makeFamily({
    buildAnswerKey: (p) => ({ kind: "decimal", expected: (p.a + p.b + 1) / 3, decimalPlaces: 2, absoluteTolerance: 0.001, strictPrecision: true }),
  });
  const result = verifyFamilyMathematics(mismatched);
  assert.equal(result.passed, false);
  assert.ok(result.issues.some((i) => i.stage === "graderSoundness" && i.detail.includes("rejected the family's own correct answer")));
});

void test("verifyFamilyMathematics: a well-formed decimal family's own correct answer, submitted as a real student would type it, is accepted", () => {
  const result = verifyFamilyMathematics(makeFamily());
  assert.equal(result.passed, true);
  // Baseline family above always has decimalPlaces:0, absoluteTolerance:1e-9, no comma —
  // confirms the happy path of the new check doesn't false-positive on an ordinary family.
});

void test("verifyFamilyMathematics: deliberate boundaryParams are exercised in addition to random seeds, and a boundary-only failure is still caught", () => {
  const family = makeFamily({
    // generateParams/validateParams never produce b < 0 — only a
    // deliberately hand-constructed boundary case does — so a failure
    // here can ONLY be reached via boundaryParams, proving it's actually
    // exercised, not just declared.
    boundaryParams: () => [{ a: 5, b: -1 }],
    validateParams: (p) => (p.b < 0 ? ["b must not be negative — this boundary case is deliberately invalid"] : []),
  });
  const result = verifyFamilyMathematics(family);
  assert.equal(result.boundaryCasesChecked, 1);
  assert.equal(result.passed, false);
  assert.ok(result.issues.some((i) => i.seed.includes("deliberate-boundary-0") && i.stage === "validateParams"));
});
