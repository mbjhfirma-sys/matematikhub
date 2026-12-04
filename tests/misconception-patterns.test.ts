import { test } from "node:test";
import assert from "node:assert/strict";
import { hasRecentlyImproved, type MisconceptionPattern } from "../src/lib/exercise-generation/misconception-patterns";

/**
 * "Mine fejl" read model (Learning Science directive §8) — coverage for
 * the only pure, independently-testable piece (`getMisconceptionPatterns`
 * itself is a DB query, exercised through the e2e spec instead, matching
 * `getReadinessReport`'s own precedent of having no unit test of its own).
 */

function makePattern(firstSeenAt: Date, lastSeenAt: Date): MisconceptionPattern {
  return {
    lessonId: "lesson-1",
    lessonTitleDa: "Test",
    catalogueCode: "HF-MAT-C-00-00",
    category: "Test",
    familyId: "test-family.v1",
    misconceptionLabel: "test label",
    instanceCount: 2,
    firstSeenAt,
    lastSeenAt,
  };
}

void test("hasRecentlyImproved: false when the label fired again recently relative to its own lifespan", () => {
  const firstSeenAt = new Date("2026-01-01T00:00:00Z");
  const lastSeenAt = new Date("2026-01-11T00:00:00Z");
  const now = new Date("2026-01-12T00:00:00Z");
  assert.equal(hasRecentlyImproved(makePattern(firstSeenAt, lastSeenAt), now), false);
});

void test("hasRecentlyImproved: true once the gap since the last occurrence exceeds half the pattern's lifespan", () => {
  const firstSeenAt = new Date("2026-01-01T00:00:00Z");
  const lastSeenAt = new Date("2026-01-11T00:00:00Z");
  const now = new Date("2026-01-20T00:00:00Z");
  assert.equal(hasRecentlyImproved(makePattern(firstSeenAt, lastSeenAt), now), true);
});

void test("hasRecentlyImproved: false when first and last occurrence are the same instant (zero lifespan, no trend to measure)", () => {
  const sameInstant = new Date("2026-01-01T00:00:00Z");
  const now = new Date("2026-02-01T00:00:00Z");
  assert.equal(hasRecentlyImproved(makePattern(sameInstant, sameInstant), now), false);
});
