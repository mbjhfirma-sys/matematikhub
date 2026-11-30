import { test } from "node:test";
import assert from "node:assert/strict";
import { registerAllFamilies } from "../src/lib/exercise-generation/families/index";
import { listFamilies } from "../src/lib/exercise-generation/registry";
import type { PedagogicalActivityType } from "../src/lib/exercise-generation/types";

registerAllFamilies();

const VALID_TYPES: Set<PedagogicalActivityType> = new Set([
  "concept_introduction",
  "interactive_exploration",
  "mathematical_prediction",
  "mathematical_construction",
  "guided_practice",
  "independent_practice",
  "error_identification",
  "error_correction",
  "real_world_application",
  "mathematical_reasoning",
  "mastery_assessment",
]);

void test("every registered family declares a non-empty, valid pedagogicalPurpose", () => {
  const families = listFamilies();
  assert.ok(families.length > 0, "expected at least one registered family");
  for (const family of families) {
    assert.ok(Array.isArray(family.pedagogicalPurpose) && family.pedagogicalPurpose.length > 0, `${family.familyId} has no pedagogicalPurpose declared`);
    for (const type of family.pedagogicalPurpose) {
      assert.ok(VALID_TYPES.has(type), `${family.familyId} declares an unknown pedagogical activity type: "${type}"`);
    }
  }
});

void test("honest coverage check: today's families skew heavily toward assessment, not teaching — concept_introduction/interactive_exploration have zero families", () => {
  const families = listFamilies();
  const byType = new Map<PedagogicalActivityType, number>();
  for (const family of families) {
    for (const type of family.pedagogicalPurpose) {
      byType.set(type, (byType.get(type) ?? 0) + 1);
    }
  }
  // This assertion exists to FAIL loudly (not silently drift out of date)
  // the day a real concept_introduction/interactive_exploration family
  // gets built — a reminder to update this test's own claim, not a
  // guard that's supposed to hold forever.
  assert.equal(byType.get("concept_introduction") ?? 0, 0);
  assert.equal(byType.get("interactive_exploration") ?? 0, 0);
});
