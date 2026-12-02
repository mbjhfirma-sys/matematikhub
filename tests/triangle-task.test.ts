import { test } from "node:test";
import assert from "node:assert/strict";
import {
  roleLetters,
  correctRelationship,
  solveTriangleTask,
  triangleVertexCoordinates,
  validateTriangleTaskAnswer,
  explainTriangleTask,
} from "../src/lib/validation/triangle-task";

// HF-MAT-C-17-07's own manuscript example: right angle at C, angle A = 30°,
// hypotenuse c = 10 cm, find the opposite side a. Manuscript's own worked
// answer: a = 5 cm.
const LESSON_17_07 = {
  rightAngleVertex: "C" as const,
  givenAngleVertex: "A" as const,
  givenAngleDegrees: 30,
  knownSideRole: "hypotenuse" as const,
  knownSideValue: 10,
  unknownSideRole: "opposite" as const,
};

void test("roleLetters: hypotenuse/opposite/adjacent map to the right vertex letters", () => {
  assert.deepEqual(roleLetters(LESSON_17_07), { hypotenuse: "c", opposite: "a", adjacent: "b" });
});

void test("roleLetters: is independent of which vertex plays which part", () => {
  assert.deepEqual(roleLetters({ rightAngleVertex: "B", givenAngleVertex: "C" }), {
    hypotenuse: "b",
    opposite: "c",
    adjacent: "a",
  });
});

void test("correctRelationship: opposite+hypotenuse -> sin, adjacent+hypotenuse -> cos, opposite+adjacent -> tan", () => {
  assert.equal(correctRelationship("opposite", "hypotenuse"), "sin");
  assert.equal(correctRelationship("hypotenuse", "opposite"), "sin");
  assert.equal(correctRelationship("adjacent", "hypotenuse"), "cos");
  assert.equal(correctRelationship("opposite", "adjacent"), "tan");
  assert.equal(correctRelationship("opposite", "opposite"), null);
});

void test("solveTriangleTask: matches the lesson's own worked answer (a=5cm)", () => {
  const sides = solveTriangleTask(LESSON_17_07);
  assert.ok(sides);
  assert.ok(Math.abs(sides.opposite - 5) < 1e-9);
  assert.ok(Math.abs(sides.hypotenuse - 10) < 1e-9);
});

void test("solveTriangleTask: consistent regardless of which side is given as 'known'", () => {
  // Same true triangle (30°, hyp=10, opposite=5, adjacent=8.660...), but
  // starting from the adjacent side instead of the hypotenuse.
  const sides = solveTriangleTask({
    rightAngleVertex: "C",
    givenAngleVertex: "A",
    givenAngleDegrees: 30,
    knownSideRole: "adjacent",
    knownSideValue: 10 * Math.cos((30 * Math.PI) / 180),
    unknownSideRole: "opposite",
  });
  assert.ok(sides);
  assert.ok(Math.abs(sides.opposite - 5) < 1e-6);
  assert.ok(Math.abs(sides.hypotenuse - 10) < 1e-6);
});

void test("solveTriangleTask: never throws, returns null on degenerate input", () => {
  assert.doesNotThrow(() => solveTriangleTask({ ...LESSON_17_07, givenAngleDegrees: 0 }));
  assert.equal(solveTriangleTask({ ...LESSON_17_07, givenAngleDegrees: 0 }), null);
  assert.equal(solveTriangleTask({ ...LESSON_17_07, givenAngleDegrees: 90 }), null);
  assert.equal(solveTriangleTask({ ...LESSON_17_07, givenAngleDegrees: NaN }), null);
  assert.equal(solveTriangleTask({ ...LESSON_17_07, knownSideValue: -1 }), null);
  assert.equal(solveTriangleTask({ ...LESSON_17_07, rightAngleVertex: "A" }), null);
});

void test("triangleVertexCoordinates: right angle vertex sits at a true 90 degree corner", () => {
  const sides = solveTriangleTask(LESSON_17_07);
  assert.ok(sides);
  const coords = triangleVertexCoordinates(LESSON_17_07, sides);
  // C (right angle) at the origin, A along +x, B along +y — legs along the
  // axes means the angle at C is exactly 90 degrees by construction.
  assert.deepEqual(coords.C, { x: 0, y: 0 });
  assert.ok(coords.A.x > 0 && coords.A.y === 0);
  assert.ok(coords.B.x === 0 && coords.B.y > 0);
});

void test("triangleVertexCoordinates: the given angle's vertex really measures givenAngleDegrees", () => {
  const sides = solveTriangleTask(LESSON_17_07);
  assert.ok(sides);
  const coords = triangleVertexCoordinates(LESSON_17_07, sides);
  // Angle at A between rays A->C and A->B, via the dot product — an
  // independent re-derivation from raw coordinates, not reusing
  // solveTriangleTask's own trig, so this genuinely checks the geometry.
  const toC = { x: coords.C.x - coords.A.x, y: coords.C.y - coords.A.y };
  const toB = { x: coords.B.x - coords.A.x, y: coords.B.y - coords.A.y };
  const dot = toC.x * toB.x + toC.y * toB.y;
  const magC = Math.hypot(toC.x, toC.y);
  const magB = Math.hypot(toB.x, toB.y);
  const angleDegrees = (Math.acos(dot / (magC * magB)) * 180) / Math.PI;
  assert.ok(Math.abs(angleDegrees - 30) < 1e-6);
});

void test("validateTriangleTaskAnswer: accepts the correct length within tolerance", () => {
  assert.equal(validateTriangleTaskAnswer(LESSON_17_07, 5), true);
  assert.equal(validateTriangleTaskAnswer(LESSON_17_07, 5.02), true);
});

void test("validateTriangleTaskAnswer: rejects a wrong length", () => {
  assert.equal(validateTriangleTaskAnswer(LESSON_17_07, 8.66), false);
  assert.equal(validateTriangleTaskAnswer(LESSON_17_07, 0), false);
});

void test("validateTriangleTaskAnswer: never throws on malformed input", () => {
  assert.doesNotThrow(() => validateTriangleTaskAnswer(LESSON_17_07, NaN));
  assert.equal(validateTriangleTaskAnswer(LESSON_17_07, NaN), false);
  assert.equal(validateTriangleTaskAnswer({ ...LESSON_17_07, givenAngleDegrees: 0 }, 5), false);
});

void test("explainTriangleTask: derivation text matches the lesson's own worked numbers", () => {
  const text = explainTriangleTask(LESSON_17_07);
  assert.match(text, /sinus\(A\) = a\/c/);
  assert.match(text, /= 5 cm\.$/);
});

void test("explainTriangleTask: the framing sentence genuinely varies with which side is known vs. unknown, not a fixed template", () => {
  const hypotenuseKnown = explainTriangleTask(LESSON_17_07); // hypotenuse known, opposite unknown
  const oppositeKnown = explainTriangleTask({ ...LESSON_17_07, knownSideRole: "opposite", unknownSideRole: "hypotenuse", knownSideValue: 5 });

  assert.match(hypotenuseKnown, /Vi kender hypotenusen og vinklen, men mangler den modstående katete\./);
  assert.match(oppositeKnown, /Vi kender den modstående katete og vinklen, men mangler hypotenusen\./);
  assert.notEqual(hypotenuseKnown, oppositeKnown, "the explanation text must differ, not just the trailing numbers");
});

void test("explainTriangleTask: uses Danish decimal comma, never a raw dot, for a non-round ratio", () => {
  // 40 degrees has no "nice" sine (sin(40 deg) ~= 0.6428), unlike LESSON_17_07's
  // 30 degrees — exercises the actual decimal-formatting path, not just an
  // integer that happens to render the same either way. Caught for real by
  // the autonomous QA directive's AI educational review, which flagged
  // explainTriangleTask rendering "0.643" instead of "0,643".
  const text = explainTriangleTask({ ...LESSON_17_07, givenAngleDegrees: 40 });
  assert.doesNotMatch(text, /\d\.\d/, `must not contain a raw decimal point in a number: ${text}`);
  assert.match(text, /0,643/);
});

void test("explainTriangleTask: still correct when solving for the hypotenuse instead", () => {
  const givens = {
    rightAngleVertex: "C" as const,
    givenAngleVertex: "A" as const,
    givenAngleDegrees: 30,
    knownSideRole: "opposite" as const,
    knownSideValue: 5,
    unknownSideRole: "hypotenuse" as const,
  };
  const text = explainTriangleTask(givens);
  assert.match(text, /= 10 cm\.$/);
});
