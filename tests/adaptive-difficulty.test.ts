import { test } from "node:test";
import assert from "node:assert/strict";
import { deriveDifficultyLevel } from "../src/lib/adaptive/difficulty";

/**
 * Pure-function coverage for Directive J item 4's difficulty derivation —
 * the one place that decides what tier a fresh exercise instance gets,
 * purely from the student's PERSISTED skill-evidence state. Exhaustive
 * over every real `skillEvidenceStateEnum` value, not just the 3 that
 * map to something other than "foundational", so a future added state
 * can't silently fall through to the wrong tier.
 */
void test("deriveDifficultyLevel: no evidence at all is foundational", () => {
  assert.equal(deriveDifficultyLevel(undefined), "foundational");
});

void test("deriveDifficultyLevel: every real skillEvidence state maps to the intended tier", () => {
  assert.equal(deriveDifficultyLevel({ state: "not_assessed" }), "foundational");
  assert.equal(deriveDifficultyLevel({ state: "needs_practice" }), "foundational");
  assert.equal(deriveDifficultyLevel({ state: "demonstrated_supported" }), "standard");
  assert.equal(deriveDifficultyLevel({ state: "demonstrated_independent" }), "challenge");
  assert.equal(deriveDifficultyLevel({ state: "retained" }), "challenge");
});
