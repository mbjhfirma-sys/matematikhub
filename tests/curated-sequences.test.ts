import { test } from "node:test";
import assert from "node:assert/strict";
import { getCuratedSequence, curatedTargetCount, curatedFamilyIdForIndex, curatedVariantForIndex } from "../src/lib/lessons/curated-sequences";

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

void test("curatedVariantForIndex: undefined for a lesson with no curated sequence", () => {
  assert.equal(curatedVariantForIndex("HF-MAT-C-99-99", 0), undefined);
});

void test("curatedVariantForIndex: HF-MAT-C-02-01's two identify-part slots cover both numerator and denominator", () => {
  assert.equal(curatedVariantForIndex("HF-MAT-C-02-01", 0), "numerator");
  assert.equal(curatedVariantForIndex("HF-MAT-C-02-01", 1), "denominator");
});

// Chapter 02 completion plan (2026-12-15) — each of HF-MAT-C-02-02..07 gets
// an 8-slot sequence alternating its one pre-existing approved family with
// one new, equally-real sibling, so a round shows genuine variety instead of
// the same single question shape 8 times, without shrinking the round's own
// length (bug #5's own "a short sequence presents as a complete round" shape
// is deliberately not reintroduced here — see that plan's own Global
// Constraints). Extended by each of that plan's own tasks as they land.
void test("getCuratedSequence: each completed chapter-02 lesson has an 8-slot sequence alternating its two real families", () => {
  const expected: Record<string, [string, string]> = {
    "HF-MAT-C-02-02": ["fraction-simplify.reduce.v1", "fraction-simplify.extend.v1"],
    "HF-MAT-C-02-03": ["fraction-arithmetic.addition.v1", "fraction-arithmetic.addition-chocolate.v1"],
    "HF-MAT-C-02-04": ["fraction-arithmetic.subtraction.v1", "fraction-arithmetic.subtraction-cake.v1"],
    "HF-MAT-C-02-05": ["fraction-arithmetic.multiplication.v1", "fraction-arithmetic.multiplication-groups.v1"],
    "HF-MAT-C-02-06": ["fraction-arithmetic.division.v1", "fraction-arithmetic.division-measuring.v1"],
    "HF-MAT-C-02-07": ["fraction-algebra.simplify.v1", "fraction-algebra.simplify-with-cancellation.v1"],
  };
  for (const [catalogueCode, [familyA, familyB]] of Object.entries(expected)) {
    const sequence = getCuratedSequence(catalogueCode);
    assert.ok(sequence, `expected a curated sequence for ${catalogueCode}`);
    assert.equal(sequence!.length, 8, `expected ${catalogueCode} to have 8 slots`);
    assert.equal(curatedTargetCount(catalogueCode), 8);
    assert.ok(sequence!.some((slot) => slot.familyId === familyA));
    assert.ok(sequence!.some((slot) => slot.familyId === familyB));
    assert.ok(sequence!.every((slot) => slot.familyId === familyA || slot.familyId === familyB));
  }
});

// directive §11 — contrasting-topic verification sequences, one per
// topic area, each reusing only already-approved families.
void test("getCuratedSequence: each §11 contrasting-topic lesson has a 3-4 slot technical-verification sequence", () => {
  const expected: Record<string, number> = {
    "HF-MAT-C-05-06": 3, // equations/algebra
    "HF-MAT-C-17-07": 3, // geometry/trigonometry
    "HF-MAT-C-19-18": 3, // statistics
    "HF-MAT-C-11-06": 3, // exponential functions
  };
  for (const [catalogueCode, length] of Object.entries(expected)) {
    const sequence = getCuratedSequence(catalogueCode);
    assert.ok(sequence, `expected a curated sequence for ${catalogueCode}`);
    assert.equal(sequence!.length, length, `expected ${catalogueCode} to have ${length} slots`);
    assert.equal(curatedTargetCount(catalogueCode), length);
  }
});
