import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePointInput, gradePoint } from "../src/lib/math/point";

/**
 * The point-answer grading glue behind every draggable-point family
 * (directive H item 4). Pure and DB-free.
 */

void test("parsePointInput: parses integer 'x,y' pairs, including negative values and surrounding whitespace", () => {
  assert.deepEqual(parsePointInput("3,5"), [3, 5]);
  assert.deepEqual(parsePointInput("-2,4"), [-2, 4]);
  assert.deepEqual(parsePointInput("2,-3"), [2, -3]);
  assert.deepEqual(parsePointInput(" 1 , 2 "), [1, 2]);
});

void test("parsePointInput: returns null for malformed or non-integer input, never throws", () => {
  assert.equal(parsePointInput(""), null);
  assert.equal(parsePointInput("hello"), null);
  assert.equal(parsePointInput("3"), null);
  assert.equal(parsePointInput("3,4,5"), null);
  assert.equal(parsePointInput("3.4,5"), null);
});

void test("gradePoint: accepts a point within tolerance on both axes, rejects outside either axis", () => {
  const key = { kind: "point" as const, x: 3, y: 5, tolerance: 0.5 };
  assert.equal(gradePoint(key, "3,5").correct, true);
  assert.equal(gradePoint(key, "4,5").correct, false);
  assert.equal(gradePoint(key, "3,6").correct, false);
});

void test("gradePoint: unparseable input is graded incorrect with a reason, never throws", () => {
  const key = { kind: "point" as const, x: 3, y: 5, tolerance: 0.5 };
  const outcome = gradePoint(key, "not a point");
  assert.equal(outcome.correct, false);
  assert.ok(outcome.reason && outcome.reason.length > 0);
});
