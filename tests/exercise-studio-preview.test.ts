import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { registerAllFamilies } from "../src/lib/exercise-generation/families/index";
import { encodePreviewInstanceId, decodePreviewInstanceId, resolvePreviewInstance, buildPreviewClientInstance } from "../src/lib/exercise-generation/preview";

registerAllFamilies();

const FAMILY_ID = "number-sets.classify.v1";
const CATALOGUE_CODE = "HF-MAT-C-01-01";

test("encodePreviewInstanceId / decodePreviewInstanceId: round-trips familyId, catalogueCode and seed exactly", () => {
  for (let i = 0; i < 20; i++) {
    const spec = { familyId: FAMILY_ID, catalogueCode: CATALOGUE_CODE, seed: randomUUID() };
    const decoded = decodePreviewInstanceId(encodePreviewInstanceId(spec));
    assert.deepEqual(decoded, spec);
  }
});

test("decodePreviewInstanceId: never mistakes a real persisted-instance UUID for a preview token", () => {
  for (let i = 0; i < 20; i++) {
    assert.equal(decodePreviewInstanceId(randomUUID()), null);
  }
  assert.equal(decodePreviewInstanceId(""), null);
  assert.equal(decodePreviewInstanceId("not-a-preview-token-at-all"), null);
});

test("resolvePreviewInstance: the same (familyId, catalogueCode, seed) always reproduces byte-identical params", () => {
  const seed = randomUUID();
  const a = resolvePreviewInstance({ familyId: FAMILY_ID, catalogueCode: CATALOGUE_CODE, seed });
  const b = resolvePreviewInstance({ familyId: FAMILY_ID, catalogueCode: CATALOGUE_CODE, seed });
  assert.deepEqual(a.params, b.params);
});

test("resolvePreviewInstance: a different seed produces a genuinely different instance across a sample", () => {
  const prompts = new Set<string>();
  for (let i = 0; i < 15; i++) {
    const { family, params } = resolvePreviewInstance({ familyId: FAMILY_ID, catalogueCode: CATALOGUE_CODE, seed: randomUUID() });
    prompts.add(family.buildPromptDa(params));
  }
  assert.ok(prompts.size > 1, "15 random seeds produced only one distinct prompt — generation is not actually varying");
});

test("resolvePreviewInstance: throws rather than silently previewing an incompatible family/lesson pair", () => {
  assert.throws(() => resolvePreviewInstance({ familyId: FAMILY_ID, catalogueCode: "HF-MAT-C-02-01", seed: randomUUID() }));
});

test("buildPreviewClientInstance: returns the exact ClientExerciseInstance shape every widget expects, with no answer key leaked", () => {
  const seed = randomUUID();
  const instance = buildPreviewClientInstance({ familyId: FAMILY_ID, catalogueCode: CATALOGUE_CODE, seed });
  assert.equal(instance.id, encodePreviewInstanceId({ familyId: FAMILY_ID, catalogueCode: CATALOGUE_CODE, seed }));
  assert.equal(instance.familyId, FAMILY_ID);
  assert.equal(instance.isComplete, false);
  assert.equal(instance.hintUsed, false);
  assert.equal(instance.explanationDa, null);
  assert.ok(instance.promptDa.length > 0);
  assert.ok(Array.isArray(instance.hintsDa));
  assert.ok(!("answerKey" in instance), "the client-facing preview instance must never carry the answer key, same as a real delivered instance");
});
