import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyFamilyMathematics } from "../src/lib/exercise-generation/quality/math-verification";
import { getFamily, hasFamily } from "../src/lib/exercise-generation/registry";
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

void test("verifyFamilyMathematics: every currently registered family passes (regression shield — a genuine failure here means a real bug shipped)", () => {
  const failures: string[] = [];
  for (const familyId of REGISTERED_FAMILY_IDS_SNAPSHOT) {
    if (!hasFamily(familyId)) continue; // tolerate a family being renamed/removed without failing this test on drift alone
    const result = verifyFamilyMathematics(getFamily(familyId));
    if (!result.passed) failures.push(`${familyId}: ${result.issues.length} issue(s), e.g. ${JSON.stringify(result.issues[0])}`);
  }
  assert.deepEqual(failures, []);
});

// A fixed snapshot, not "every registered family" dynamically — so this
// test's failure set is reproducible and doesn't silently grow/shrink as
// unrelated families are added elsewhere in the same test run.
const REGISTERED_FAMILY_IDS_SNAPSHOT = [
  "triangle-task.sin.right-triangle.v1",
  "linear-equation.two-step.v1",
  "basic-arithmetic.four-operations.v1",
  "rounding.precision.v1",
  "fraction-arithmetic.addition.v1",
  "percentage-calculate.of-quantity.v1",
  "interest-formula.capital-growth.v1",
];
