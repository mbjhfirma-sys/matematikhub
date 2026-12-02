import { numericEquivalentOverSamples, extractVariables, substitutionSatisfiesEquation } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * Shared, reusable building blocks for `ExerciseFamilyDefinition.
 * referenceCheck` (subscription-based QA directive §1: "implement
 * independent mathematical reference validators... reuse existing
 * domain-specific mathematical tests and reference calculations wherever
 * possible"). Each helper here verifies a family's CLAIMED answer against
 * a genuinely different computation than the one that produced it — a
 * second oracle, not a restatement of the first:
 *
 *  - `verifyExpressionEquivalence` reuses the SAME compute-engine numeric-
 *    sampling equivalence check that already grades every student's
 *    expression submission, applied here to the generator's own claimed
 *    answer instead — a general-purpose CAS evaluator is a structurally
 *    different code path than a family's hand-written simplification
 *    logic, so it catches real bugs in the latter.
 *  - `verifyEquationBySubstitution` is the textbook "plug it back in" check:
 *    it does not care how a solution was derived, only whether it actually
 *    satisfies the equation as DISPLAYED to the student — which catches a
 *    class of bug no amount of re-checking the solving arithmetic ever
 *    could (a display/notation bug in the equation string itself).
 *  - `verifyByRecomputation` lets a family supply its own alternate
 *    derivation (a different formula, a different order of operations, a
 *    forward/inverse round-trip) and compares it to the stored answer
 *    within an explicit tolerance.
 */

export type ReferenceCheckOutcome = { ok: boolean; detail?: string };

/** Independent symbolic-equivalence check for an algebra family's own
 * claimed simplification/reduction/solution — e.g. does the ORIGINAL
 * expression a student was given really reduce to the CLAIMED answer. */
export function verifyExpressionEquivalence(originalExpr: string, claimedExpr: string): ReferenceCheckOutcome {
  const variables = extractVariables(originalExpr, claimedExpr);
  const result = numericEquivalentOverSamples(originalExpr, claimedExpr, variables);
  if (result === "equivalent") return { ok: true };
  if (result === "uncertain") {
    return { ok: false, detail: `could not establish with confidence whether "${originalExpr}" is equivalent to the claimed answer "${claimedExpr}"` };
  }
  return { ok: false, detail: `"${originalExpr}" is NOT equivalent to the claimed answer "${claimedExpr}"` };
}

/**
 * Verifies a claimed numeric solution by substituting it into the
 * equation AS DISPLAYED (a single "lhs=rhs" string, the same shape
 * `buildPromptDa` renders) and checking both sides evaluate to the same
 * number — independent of whatever method actually solved for it.
 */
export function verifyEquationBySubstitution(equationString: string, variable: string, solutionValue: number): ReferenceCheckOutcome {
  const parts = equationString.split("=");
  if (parts.length !== 2) {
    return { ok: false, detail: `equation string "${equationString}" does not have exactly one "="` };
  }
  if (!Number.isFinite(solutionValue)) {
    return { ok: false, detail: `claimed solution for ${variable} is not a finite number: ${solutionValue}` };
  }
  const result = substitutionSatisfiesEquation(parts[0], parts[1], variable, solutionValue);
  if (result === "satisfied") return { ok: true };
  if (result === "could_not_evaluate") {
    return { ok: false, detail: `could not evaluate "${equationString}" at ${variable}=${solutionValue}` };
  }
  return { ok: false, detail: `"${equationString}" is NOT satisfied by ${variable}=${solutionValue}` };
}

/** A family-supplied alternate derivation, compared to the stored answer
 * within an explicit tolerance — the most general fallback for families
 * whose answer is a single number but isn't naturally expression-shaped. */
export function verifyByRecomputation(expected: number, recomputed: number, tolerance: number, detailPrefix: string): ReferenceCheckOutcome {
  if (!Number.isFinite(recomputed)) return { ok: false, detail: `${detailPrefix}: independent recomputation produced a non-finite value` };
  if (Math.abs(expected - recomputed) <= tolerance) return { ok: true };
  return {
    ok: false,
    detail: `${detailPrefix}: independent recomputation gives ${recomputed}, but the answer key has ${expected} (difference ${Math.abs(expected - recomputed)} exceeds tolerance ${tolerance})`,
  };
}
