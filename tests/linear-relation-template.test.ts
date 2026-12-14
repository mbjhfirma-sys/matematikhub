import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { createLinearRelationFamily, type LinearRelationTemplateConfig } from "../src/lib/exercise-generation/families/configurable/linear-relation-template";
import { configContentFingerprint } from "../src/lib/exercise-generation/families/configurable/config-fingerprint";
import { computeFamilyContentHash, _clearContentHashCacheForTests } from "../src/lib/exercise-generation/content-hash";
import type { ExerciseFamilyDefinition } from "../src/lib/exercise-generation/types";

/**
 * Data-driven exercise authoring pilot §2 — the generic engine every
 * pilot config (`pilot-configs.ts`) is built from, tested on its own
 * small synthetic config rather than the real pilot ones, so a bug here
 * is caught independently of any one config's own wording choices.
 */

const baseConfig: LinearRelationTemplateConfig = {
  familyId: "test.linear-relation-template.v1",
  generatorVersion: "test-v1",
  supportedLessonCodes: ["HF-MAT-C-11-02"],
  requiredConcepts: ["test-concept"],
  pedagogicalPurpose: ["guided_practice"],
  slope: 2,
  intercept: 3,
  domainRange: { min: -10, max: 10, exclude: [0] },
  directions: [{ id: "forward", solveForOutput: true }],
  rounding: { decimalPlaces: 0, absoluteTolerance: 0 },
  wording: {
    buildPromptDa: (view) => `prompt ${view.given}`,
    buildExplanationDa: (view) => `explanation ${view.expected}`,
    buildHintsDa: (view) => [`hint ${view.directionId}`],
  },
};

void test("createLinearRelationFamily: same seed reproduces an identical generated instance", () => {
  const family = createLinearRelationFamily(baseConfig);
  const context = getLessonContext(family.supportedLessonCodes[0]);
  for (const seed of ["1", "2", "42", "hello-world"]) {
    const rngA = createRng(`${family.familyId}:${seed}`);
    const rngB = createRng(`${family.familyId}:${seed}`);
    assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context));
  }
});

void test("createLinearRelationFamily: property — generateParams's own output always passes validateParams", () => {
  const family = createLinearRelationFamily(baseConfig);
  const context = getLessonContext(family.supportedLessonCodes[0]);
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:${seed}`);
      const params = family.generateParams(rng, context);
      assert.deepEqual(family.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("createLinearRelationFamily: forward direction (solveForOutput) answers y = slope*x + intercept", () => {
  const family = createLinearRelationFamily(baseConfig);
  const context = getLessonContext(family.supportedLessonCodes[0]);
  for (let i = 0; i < 40; i++) {
    const rng = createRng(`forward:${i}`);
    const params = family.generateParams(rng, context);
    const answerKey = family.buildAnswerKey(params);
    assert.equal(answerKey.expected, 2 * params.base + 3);
    assert.ok(gradeAnswerField(answerKey, answerKey.expected).correct);
  }
});

void test("createLinearRelationFamily: inverse direction (!solveForOutput) is shown y and answers back x, never recomputing a different x", () => {
  const inverseConfig: LinearRelationTemplateConfig = { ...baseConfig, directions: [{ id: "inverse", solveForOutput: false }] };
  const family = createLinearRelationFamily(inverseConfig);
  const context = getLessonContext(family.supportedLessonCodes[0]);
  for (let i = 0; i < 40; i++) {
    const rng = createRng(`inverse:${i}`);
    const params = family.generateParams(rng, context);
    const answerKey = family.buildAnswerKey(params);
    assert.equal(answerKey.expected, params.base);
    assert.ok(gradeAnswerField(answerKey, answerKey.expected).correct);
  }
});

void test("createLinearRelationFamily: referenceCheck is a genuine second oracle that rejects a wrong answer", () => {
  const family = createLinearRelationFamily(baseConfig);
  const context = getLessonContext(family.supportedLessonCodes[0]);
  const rng = createRng("ref-check:1");
  const params = family.generateParams(rng, context);
  const answerKey = family.buildAnswerKey(params);
  const outcome = family.referenceCheck!(params, { ...answerKey, expected: answerKey.expected + 1 });
  assert.equal(outcome.ok, false);
});

void test("createLinearRelationFamily: respects a difficulty-specific domain range, falling back to the default range for 'standard'", () => {
  const difficultyConfig: LinearRelationTemplateConfig = {
    ...baseConfig,
    domainRange: { min: -10, max: 10, exclude: [0] },
    difficultyDomainRange: { challenge: { min: 100, max: 200 } },
  };
  const family = createLinearRelationFamily(difficultyConfig);
  const context = getLessonContext(family.supportedLessonCodes[0]);

  for (let i = 0; i < 20; i++) {
    const rng = createRng(`standard:${i}`);
    const params = family.generateParams(rng, context, "standard");
    assert.ok(params.base >= -10 && params.base <= 10);
  }
  for (let i = 0; i < 20; i++) {
    const rng = createRng(`challenge:${i}`);
    const params = family.generateParams(rng, context, "challenge");
    assert.ok(params.base >= 100 && params.base <= 200);
  }
});

void test("createLinearRelationFamily: boundaryParams probes the domain range's own min/max plus any extra boundary values", () => {
  const configWithExtra: LinearRelationTemplateConfig = { ...baseConfig, extraBoundaryBase: [5] };
  const family = createLinearRelationFamily(configWithExtra);
  const bases = (family.boundaryParams?.() ?? []).map((p) => p.base);
  assert.ok(bases.includes(-10));
  assert.ok(bases.includes(10));
  assert.ok(bases.includes(5));
});

void test("createLinearRelationFamily: validateParams rejects a directionId/solveForOutput mismatch", () => {
  const family = createLinearRelationFamily(baseConfig);
  const issues = family.validateParams({ directionId: "forward", solveForOutput: false, slope: 2, intercept: 3, base: 4 });
  assert.ok(issues.length > 0);
});

/**
 * Data-driven exercise authoring pilot §4 — "the existing content-hash
 * sampling must not silently miss configuration changes." Every family
 * this factory builds shares the exact same `buildMisconceptionFeedbackDa`
 * WRAPPER source text, which is what content-hash.ts source-hashes — so
 * without `contentFingerprintExtra`, two configs differing ONLY in their
 * own misconception wording would hash identically. This proves the gap
 * (first assertion) and the fix (second).
 */
void test("configContentFingerprint: two configs differing only in misconception wording fingerprint differently", () => {
  const configA: LinearRelationTemplateConfig = {
    ...baseConfig,
    wording: { ...baseConfig.wording, buildMisconceptionFeedbackDa: () => "feedback A" },
  };
  const configB: LinearRelationTemplateConfig = {
    ...baseConfig,
    wording: { ...baseConfig.wording, buildMisconceptionFeedbackDa: () => "feedback B" },
  };
  assert.notEqual(configContentFingerprint(configA), configContentFingerprint(configB));
});

void test("computeFamilyContentHash: a configured family's own contentFingerprintExtra makes a misconception-wording-only change move the hash, closing the blind spot a bare wrapper would leave", () => {
  const configA: LinearRelationTemplateConfig = {
    ...baseConfig,
    familyId: "test.linear-relation-template.hash-a.v1",
    wording: { ...baseConfig.wording, buildMisconceptionFeedbackDa: () => "feedback A" },
  };
  const configB: LinearRelationTemplateConfig = {
    ...configA,
    familyId: "test.linear-relation-template.hash-a.v1",
    wording: { ...baseConfig.wording, buildMisconceptionFeedbackDa: () => "feedback B" },
  };
  const familyA = createLinearRelationFamily(configA) as unknown as ExerciseFamilyDefinition<unknown, unknown>;
  const familyB = createLinearRelationFamily(configB) as unknown as ExerciseFamilyDefinition<unknown, unknown>;

  // Sanity check confirming the real blind spot: strip contentFingerprintExtra
  // from both and the generic wrapper's source text is identical either way.
  const strippedA = { ...familyA, contentFingerprintExtra: undefined };
  const strippedB = { ...familyB, contentFingerprintExtra: undefined };
  const hashStrippedA = computeFamilyContentHash(strippedA);
  _clearContentHashCacheForTests();
  const hashStrippedB = computeFamilyContentHash(strippedB);
  _clearContentHashCacheForTests();
  assert.equal(hashStrippedA, hashStrippedB, "sanity check: without contentFingerprintExtra, the blind spot is real — these must collide");

  const hashA = computeFamilyContentHash(familyA);
  _clearContentHashCacheForTests();
  const hashB = computeFamilyContentHash(familyB);
  assert.notEqual(hashA, hashB, "with contentFingerprintExtra, a misconception-wording-only config change must move the hash");
});
