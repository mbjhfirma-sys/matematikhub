/**
 * Geometry + trig for Triangle Explorer (`triangle_task`) — one module
 * shared by the server action (grading), the deterministic publish-gate
 * (validate.ts), and the client component (diagram layout), so the
 * question text, the figure, and the correctness check are all pure
 * functions of the same small "givens" object and can never disagree with
 * each other. There is no separately-stored "correct answer": a right
 * triangle is fully determined by its right angle, one more angle, and one
 * side length (ASA), so the unknown side is always re-derived from the
 * givens, exactly like graph_task re-derives its correct slider values
 * from targetPoints instead of storing them.
 */

import { formatNumberDa } from "@/lib/math/format-da";

export type TriangleVertex = "A" | "B" | "C";
export type TriangleSideRole = "hypotenuse" | "opposite" | "adjacent";

export type TriangleTaskGivens = {
  rightAngleVertex: TriangleVertex;
  givenAngleVertex: TriangleVertex;
  givenAngleDegrees: number;
  knownSideRole: TriangleSideRole;
  knownSideValue: number;
  unknownSideRole: TriangleSideRole;
};

export const ROLE_NAME_DA: Record<TriangleSideRole, string> = {
  hypotenuse: "hypotenusen",
  opposite: "den modstående katete",
  adjacent: "den hosliggende katete",
};

export const RELATIONSHIP_NAME_DA: Record<"sin" | "cos" | "tan", string> = {
  sin: "sinus",
  cos: "cosinus",
  tan: "tangens",
};

const NUMERATOR_ROLE: Record<"sin" | "cos" | "tan", TriangleSideRole> = { sin: "opposite", cos: "adjacent", tan: "opposite" };
const DENOMINATOR_ROLE: Record<"sin" | "cos" | "tan", TriangleSideRole> = { sin: "hypotenuse", cos: "hypotenuse", tan: "adjacent" };

function thirdVertex(v1: TriangleVertex, v2: TriangleVertex): TriangleVertex {
  for (const v of ["A", "B", "C"] as const) if (v !== v1 && v !== v2) return v;
  throw new Error("unreachable: A/B/C always has a third member once two are excluded");
}

// Side opposite a vertex is named by that vertex's own lowercase letter —
// the standard convention, independent of which vertex carries the right
// angle. hypotenuse = side opposite the right angle; opposite/adjacent are
// relative to givenAngleVertex specifically.
export function roleLetters(
  g: Pick<TriangleTaskGivens, "rightAngleVertex" | "givenAngleVertex">,
): Record<TriangleSideRole, string> {
  const third = thirdVertex(g.rightAngleVertex, g.givenAngleVertex);
  return {
    hypotenuse: g.rightAngleVertex.toLowerCase(),
    opposite: g.givenAngleVertex.toLowerCase(),
    adjacent: third.toLowerCase(),
  };
}

export function correctRelationship(knownRole: TriangleSideRole, unknownRole: TriangleSideRole): "sin" | "cos" | "tan" | null {
  if (knownRole === unknownRole) return null;
  const pair = new Set([knownRole, unknownRole]);
  if (pair.has("opposite") && pair.has("hypotenuse")) return "sin";
  if (pair.has("adjacent") && pair.has("hypotenuse")) return "cos";
  if (pair.has("opposite") && pair.has("adjacent")) return "tan";
  return null;
}

// Never throws — a malformed/adversarial givens object (out-of-range
// angle, non-positive side, NaN) grades as "unsolvable", not as a crash.
export function solveTriangleTask(
  g: TriangleTaskGivens,
): { hypotenuse: number; opposite: number; adjacent: number } | null {
  if (!Number.isFinite(g.givenAngleDegrees) || g.givenAngleDegrees <= 0 || g.givenAngleDegrees >= 90) return null;
  if (!Number.isFinite(g.knownSideValue) || g.knownSideValue <= 0) return null;
  if (g.rightAngleVertex === g.givenAngleVertex) return null;

  const theta = (g.givenAngleDegrees * Math.PI) / 180;
  let hypotenuse: number, opposite: number, adjacent: number;
  if (g.knownSideRole === "hypotenuse") {
    hypotenuse = g.knownSideValue;
    opposite = hypotenuse * Math.sin(theta);
    adjacent = hypotenuse * Math.cos(theta);
  } else if (g.knownSideRole === "opposite") {
    opposite = g.knownSideValue;
    hypotenuse = opposite / Math.sin(theta);
    adjacent = hypotenuse * Math.cos(theta);
  } else {
    adjacent = g.knownSideValue;
    hypotenuse = adjacent / Math.cos(theta);
    opposite = hypotenuse * Math.sin(theta);
  }
  if (![hypotenuse, opposite, adjacent].every((v) => Number.isFinite(v) && v > 0)) return null;
  return { hypotenuse, opposite, adjacent };
}

// Right-angle vertex at the origin with both legs along the axes (so the
// right angle is visually self-evident), given-angle vertex on the
// positive x-axis (the segment between them is the adjacent leg), third
// vertex on the positive y-axis (the segment from the right angle to it is
// the opposite leg). Nothing here is secret — like graph_task's
// targetPoints, the full triangle is a mathematical consequence of the
// givens (the "unknown" side is only withheld as a *displayed number*, not
// as information the geometry needs), so this is safe to compute and
// render on the client.
export function triangleVertexCoordinates(
  g: Pick<TriangleTaskGivens, "rightAngleVertex" | "givenAngleVertex">,
  sides: { opposite: number; adjacent: number },
): Record<TriangleVertex, { x: number; y: number }> {
  const third = thirdVertex(g.rightAngleVertex, g.givenAngleVertex);
  const coords: Record<TriangleVertex, { x: number; y: number }> = {
    A: { x: 0, y: 0 },
    B: { x: 0, y: 0 },
    C: { x: 0, y: 0 },
  };
  coords[g.rightAngleVertex] = { x: 0, y: 0 };
  coords[g.givenAngleVertex] = { x: sides.adjacent, y: 0 };
  coords[third] = { x: 0, y: sides.opposite };
  return coords;
}

export function validateTriangleTaskAnswer(g: TriangleTaskGivens, submittedValue: number, toleranceAbs = 0.05): boolean {
  if (!Number.isFinite(submittedValue)) return false;
  const sides = solveTriangleTask(g);
  if (!sides) return false;
  return Math.abs(submittedValue - sides[g.unknownSideRole]) <= toleranceAbs;
}

// The scenario sentence the student reads before working the three steps.
// Deliberately never names either side's *role* (opposite/adjacent/
// hypotenuse) — that classification is exactly what the "identify" step
// tests, so stating it here would hand away the answer. Naming the
// unknown side's *letter* is not a leak: the diagram labels that same
// segment the same way (like a textbook figure marking an unknown side
// "a = ?"), it just doesn't say what role "a" plays.
export function describeScenarioDa(g: TriangleTaskGivens): string {
  const letters = roleLetters(g);
  return (
    `I den retvinklede trekant ABC er vinkel ${g.rightAngleVertex} ret. ` +
    `Vinkel ${g.givenAngleVertex} = ${g.givenAngleDegrees}°. Siden ${letters[g.knownSideRole]} = ${g.knownSideValue} cm. ` +
    `Find siden ${letters[g.unknownSideRole]} (markeret med ? på figuren).`
  );
}

// A full, mechanically-generated worked solution — never hand-authored, so
// it can't drift from solveTriangleTask's own arithmetic. Shown only once
// the student has completed all three steps.
export function explainTriangleTask(g: TriangleTaskGivens): string {
  const sides = solveTriangleTask(g);
  const rel = correctRelationship(g.knownSideRole, g.unknownSideRole);
  if (!sides || !rel) return "";
  const letters = roleLetters(g);
  const relDa = RELATIONSHIP_NAME_DA[rel];
  const numLetter = letters[NUMERATOR_ROLE[rel]];
  const denLetter = letters[DENOMINATOR_ROLE[rel]];
  const ratio = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[rel]((g.givenAngleDegrees * Math.PI) / 180);
  // Danish decimal comma, not JS's default dot (AI educational review
  // caught this rendering as "0.643" / "23.3" — see format-da.ts).
  const ratioRounded = formatNumberDa(Math.round(ratio * 1000) / 1000);
  const unknownValue = formatNumberDa(Math.round(sides[g.unknownSideRole] * 10) / 10);
  const knownSideValueDa = formatNumberDa(g.knownSideValue);

  // A natural-language framing sentence before the formula — explains WHY
  // this relationship applies to THIS instance specifically (which side is
  // known, which is missing, which two roles the relationship connects),
  // not a hardcoded sentence pasted onto every triangle. It genuinely
  // varies with the generated instance: a different knownSideRole/
  // unknownSideRole/relationship pair produces different wording, not just
  // different numbers in the same template (confirmed in
  // tests/triangle-task.test.ts).
  const framingDa =
    `Vi kender ${ROLE_NAME_DA[g.knownSideRole]} og vinklen, men mangler ${ROLE_NAME_DA[g.unknownSideRole]}. ` +
    `Derfor bruger vi ${relDa}, som beskriver forholdet mellem ${ROLE_NAME_DA[NUMERATOR_ROLE[rel]]} og ${ROLE_NAME_DA[DENOMINATOR_ROLE[rel]]}.`;

  const formula = `${relDa}(${g.givenAngleVertex}) = ${numLetter}/${denLetter}`;
  const substituted = `${relDa}(${g.givenAngleDegrees}°) = ${ratioRounded}`;

  const calculationDa =
    g.unknownSideRole === NUMERATOR_ROLE[rel]
      ? `${formula}. ${substituted}, så ${numLetter} = ${denLetter} · ${relDa}(${g.givenAngleDegrees}°) = ${knownSideValueDa} · ${ratioRounded} = ${unknownValue} cm.`
      : `${formula}. ${substituted}, så ${denLetter} = ${numLetter} / ${relDa}(${g.givenAngleDegrees}°) = ${knownSideValueDa} / ${ratioRounded} = ${unknownValue} cm.`;

  return `${framingDa} ${calculationDa}`;
}
