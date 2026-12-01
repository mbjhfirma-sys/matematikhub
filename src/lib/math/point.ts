import { pointWithinTolerance } from "@/components/math-board/graph-math";

export type PointAnswerKey = { kind: "point"; x: number; y: number; tolerance: number };

export type PointGradeOutcome = { correct: boolean; reason?: string };

/**
 * Parses "x,y" (the format the point-placement widgets submit, mirroring
 * `parseFractionInput`'s own "n/d" convention) into a coordinate pair.
 * Deliberately INTEGER-only: every point-placement family snaps to a
 * whole-unit grid (`drawDraggablePoint`'s own default) and every widget
 * that produces this string rounds before sending it — there is no
 * manual text-entry path a student could type a decimal into. Allowing
 * comma as BOTH the pair-separator and a Danish decimal separator would
 * make "3,4,5" genuinely ambiguous; restricting to integers removes that
 * ambiguity rather than guessing at it. Never throws.
 */
export function parsePointInput(input: string): [number, number] | null {
  const match = input.trim().match(/^(-?\d+)\s*,\s*(-?\d+)$/);
  if (!match) return null;
  return [parseInt(match[1], 10), parseInt(match[2], 10)];
}

export function gradePoint(expected: PointAnswerKey, studentInput: string): PointGradeOutcome {
  const parsed = parsePointInput(studentInput);
  if (!parsed) return { correct: false, reason: "Punktets koordinater kunne ikke aflæses." };
  const [x, y] = parsed;
  const correct = pointWithinTolerance({ x, y }, { x: expected.x, y: expected.y }, expected.tolerance);
  return { correct, reason: correct ? undefined : "Punktet er placeret det forkerte sted." };
}
