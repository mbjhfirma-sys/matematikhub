import { numericEquivalentOverSamples, extractVariables, substitutionSatisfiesEquation, evaluateNumericExpression } from "@/lib/curriculum-pipeline/answer-kinds";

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

/**
 * Evaluates a numeric expression built FRESH from a family's own raw
 * params (never the family's own prompt-rendering string — a sibling
 * function written independently here, so a bug shared between the
 * rendered prompt and the computed answer still gets caught) through the
 * compute-engine CAS parser, and compares it to the claimed answer. The
 * single most reusable check across the plain-arithmetic/order-of-
 * operations/powers/percentage families — see `evaluateNumericExpression`
 * for the exact syntax (ASCII operators, `{}`-braced exponents).
 */
export function verifyNumericExpressionValue(expression: string, claimedValue: number, tolerance: number): ReferenceCheckOutcome {
  const recomputed = evaluateNumericExpression(expression);
  if (recomputed === null) return { ok: false, detail: `could not independently evaluate expression "${expression}"` };
  return verifyByRecomputation(claimedValue, recomputed, tolerance, `expression "${expression}"`);
}

function gcdExact(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a === 0 ? 1 : a;
}

/**
 * Independent exact-fraction cross-check for the fraction-domain families.
 * `rawNumerator`/`rawDenominator` must be computed by the CALLER using a
 * formula written fresh for the check (cross-multiplication, not a call
 * into `@/lib/math/fraction.ts`'s own `addFractions`/`reduceFraction`/...
 * — those are exactly the functions the generator itself used to build
 * the answer key, so calling them again here would not be independent of
 * a bug shared by both). Compares by cross-multiplication only — never
 * floats — so it is exact for arbitrarily large integers. `requireLowest
 * Terms` additionally rejects a correct-but-unreduced claim, for the
 * lessons whose own point is the reduction step itself.
 */
export function verifyExactFraction(
  claimedNumerator: number,
  claimedDenominator: number,
  rawNumerator: number,
  rawDenominator: number,
  requireLowestTerms: boolean,
): ReferenceCheckOutcome {
  if (claimedDenominator === 0) return { ok: false, detail: "claimed denominator is 0" };
  if (rawDenominator === 0) return { ok: false, detail: "independently recomputed denominator is 0" };
  if (claimedNumerator * rawDenominator !== rawNumerator * claimedDenominator) {
    return {
      ok: false,
      detail: `claimed ${claimedNumerator}/${claimedDenominator} is not equal in value to the independently recomputed ${rawNumerator}/${rawDenominator}`,
    };
  }
  if (requireLowestTerms) {
    const divisor = gcdExact(claimedNumerator, claimedDenominator);
    if (divisor !== 1) {
      return { ok: false, detail: `claimed ${claimedNumerator}/${claimedDenominator} is not in lowest terms (common factor ${divisor})` };
    }
  }
  return { ok: true };
}
