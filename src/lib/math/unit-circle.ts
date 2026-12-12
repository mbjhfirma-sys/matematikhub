/**
 * Shared unit-circle math — the one source of truth for every HF-MAT-C-17-03
 * through 17-06 family (point-coordinates, read-cosine, read-sine,
 * tangent-ratio) and their shared `UnitCircleDiagram` visual, instead of
 * each family re-deriving cos/sin/tan from an angle its own way. Degrees-
 * based today because every current lesson restricts itself to 0°-90° (the
 * manuscripts' own stated scope) — `degreesToRadians` is exported on its
 * own so a future Math B/A lesson needing radians reuses the same
 * conversion rather than this module growing a parallel radians API before
 * anything needs one.
 */

export function degreesToRadians(angleDegrees: number): number {
  return (angleDegrees * Math.PI) / 180;
}

export function pointOnUnitCircle(angleDegrees: number): { x: number; y: number } {
  const theta = degreesToRadians(angleDegrees);
  return { x: Math.cos(theta), y: Math.sin(theta) };
}

/** `sin(v)/cos(v)` computed from the live point, not a separate Math.tan
 * call — keeps this module internally consistent (one trig evaluation per
 * angle) while still giving callers (and tests) a convenient named export. */
export function tangentOfAngle(angleDegrees: number): number {
  const { x, y } = pointOnUnitCircle(angleDegrees);
  return y / x;
}

/** The handful of angles whose exact coordinates a Danish HF C textbook
 * states without a calculator (0°, 30°, 45°, 60°, 90°) — used by
 * unit-circle.point-coordinates.v1 to decide whether "=" or "≈" belongs in
 * front of a displayed value, and shared rather than re-listed per family. */
export const EXACT_UNIT_CIRCLE_ANGLES: readonly number[] = [0, 30, 45, 60, 90];
