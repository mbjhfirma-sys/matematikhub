import { test } from "node:test";
import assert from "node:assert/strict";
import { getCuratedSequence, curatedTargetCount, curatedFamilyIdForIndex } from "../src/lib/lessons/curated-sequences";

void test("getCuratedSequence: returns null for a lesson with no curated sequence", () => {
  assert.equal(getCuratedSequence("HF-MAT-C-99-99"), null);
});

void test("getCuratedSequence: returns the configured sequence for HF-MAT-C-02-01", () => {
  const sequence = getCuratedSequence("HF-MAT-C-02-01");
  assert.ok(sequence);
  assert.ok(sequence.length >= 2);
  assert.ok(sequence.every((slot) => typeof slot.familyId === "string" && slot.familyId.length > 0));
});

void test("curatedTargetCount: null for a lesson with no curated sequence", () => {
  assert.equal(curatedTargetCount("HF-MAT-C-99-99"), null);
});

void test("curatedTargetCount: equals the configured sequence's length for HF-MAT-C-02-01", () => {
  const sequence = getCuratedSequence("HF-MAT-C-02-01")!;
  assert.equal(curatedTargetCount("HF-MAT-C-02-01"), sequence.length);
});

void test("curatedFamilyIdForIndex: null for a lesson with no curated sequence", () => {
  assert.equal(curatedFamilyIdForIndex("HF-MAT-C-99-99", 0), null);
});

void test("curatedFamilyIdForIndex: returns each slot's own familyId in order", () => {
  const sequence = getCuratedSequence("HF-MAT-C-02-01")!;
  for (let i = 0; i < sequence.length; i++) {
    assert.equal(curatedFamilyIdForIndex("HF-MAT-C-02-01", i), sequence[i].familyId);
  }
});

void test("curatedFamilyIdForIndex: clamps to the last slot when the index runs past the sequence's length", () => {
  const sequence = getCuratedSequence("HF-MAT-C-02-01")!;
  assert.equal(curatedFamilyIdForIndex("HF-MAT-C-02-01", sequence.length + 5), sequence[sequence.length - 1].familyId);
});
