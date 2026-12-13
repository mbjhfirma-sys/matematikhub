import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveCompletionWrite } from "../src/lib/lessons/content-block-actions";

/**
 * Learning-integrity corrective pass ("UNIFIED STUDENT LEARNING
 * EXPERIENCE" directive §3): an ungraded completion write (correctCount
 * === null, markStepRead's own case) must never overwrite a previously
 * GRADED completion's score.
 */

void test("resolveCompletionWrite: an ungraded write never erases an existing graded score", () => {
  const existing = { correctCount: 3, totalCount: 4 };
  const incoming = { correctCount: null, totalCount: null };
  assert.deepEqual(resolveCompletionWrite(existing, incoming), existing);
});

void test("resolveCompletionWrite: an ungraded write with no existing row stays ungraded", () => {
  const incoming = { correctCount: null, totalCount: null };
  assert.deepEqual(resolveCompletionWrite(null, incoming), incoming);
});

void test("resolveCompletionWrite: an ungraded write over an existing ungraded row stays ungraded", () => {
  const existing = { correctCount: null, totalCount: null };
  const incoming = { correctCount: null, totalCount: null };
  assert.deepEqual(resolveCompletionWrite(existing, incoming), incoming);
});

void test("resolveCompletionWrite: a graded write always applies, including a retry with a different score", () => {
  const existing = { correctCount: 1, totalCount: 3 };
  const incoming = { correctCount: 3, totalCount: 3 };
  assert.deepEqual(resolveCompletionWrite(existing, incoming), incoming);
});

void test("resolveCompletionWrite: a graded write applies even over no existing row", () => {
  const incoming = { correctCount: 1, totalCount: 1 };
  assert.deepEqual(resolveCompletionWrite(null, incoming), incoming);
});
