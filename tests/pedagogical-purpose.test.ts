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

void test("honest coverage check: today's families still skew heavily toward assessment, not teaching — interactive_exploration still has zero families", () => {
  const families = listFamilies();
  const byType = new Map<PedagogicalActivityType, number>();
  for (const family of families) {
    for (const type of family.pedagogicalPurpose) {
      byType.set(type, (byType.get(type) ?? 0) + 1);
    }
  }
  // 2026-12-12: the first two real concept_introduction families were
  // built (trigonometry.similar-triangles-ratio.v1 and
  // unit-circle.point-coordinates.v1 — both genuinely teach a new idea,
  // scale-invariant ratios and the (cos v, sin v) point mapping, rather
  // than only assessing one already taught elsewhere) — updated this
  // assertion rather than letting it silently drift, per this test's own
  // original comment. interactive_exploration (a genuinely draggable,
  // explore-by-manipulating family) still has none; this assertion keeps
  // the same "fail loudly the day that changes" role for that one type.
  assert.equal(byType.get("concept_introduction") ?? 0, 2);
  assert.equal(byType.get("interactive_exploration") ?? 0, 0);
});
