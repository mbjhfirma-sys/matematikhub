import { simplify } from "@cortex-js/compute-engine";
import type { ValidationResult } from "./linear-equations";

// Same unboxing need as linear-equations.ts — simplify() can return a rich
// boxed-expression object even for a simple result; round-tripping through
// JSON gives a plain, comparable structure regardless of the internal shape.
function unbox(value: unknown): unknown {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

// Compute Engine surfaces a parse failure as an "Error" node rather than
// throwing (confirmed empirically) — its position in the tree varies, so a
// substring check on the serialized form is the reliable way to detect it.
function isUnparseable(unboxed: unknown): boolean {
  return JSON.stringify(unboxed).includes('"Error"');
}

function isEquation(unboxed: unknown): boolean {
  return Array.isArray(unboxed) && unboxed[0] === "Equal";
}

/**
 * Validates a "simplify/reduce this expression" answer (skill A02) against
 * its target simplified form. Deliberately narrow — the "reliable subset"
 * for A02, not a general CAS-equivalence checker. Returns the same
 * {result, detailDa} shape as validateLinearEquationStep so both share one
 * dispatch and one persisted ValidationResult enum (see practice/actions.ts).
 */
export function validateExpressionSimplification(input: {
  studentExpressionLatex: string;
  targetSimplifiedLatex: string;
}): { result: ValidationResult; detailDa: string } {
  const trimmed = input.studentExpressionLatex.trim();
  if (!trimmed) {
    return { result: "uncertain", detailDa: "Feltet er tomt — skriv det reducerede udtryk." };
  }

  const studentSimplified = unbox(simplify(trimmed));
  if (isUnparseable(studentSimplified)) {
    return {
      result: "uncertain",
      detailDa: "Kunne ikke tolkes som et udtryk — tjek parenteser og tegn, og prøv igen.",
    };
  }
  if (isEquation(studentSimplified)) {
    return {
      result: "uncertain",
      detailDa: "Dette ligner en ligning — her skal du reducere et udtryk, ikke sætte det lig med noget.",
    };
  }

  const targetSimplified = unbox(simplify(input.targetSimplifiedLatex));
  const matchesValue = JSON.stringify(studentSimplified) === JSON.stringify(targetSimplified);

  if (!matchesValue) {
    return {
      result: "arithmetic_slip",
      detailDa: "Udtrykket reducerer til noget andet end det rigtige svar — regn det igennem igen, led for led.",
    };
  }

  // Right value, but still literally contains unexpanded parentheses — the
  // actual ask for A02 ("reduce and rearrange") isn't done yet.
  if (/[()]/.test(trimmed)) {
    return {
      result: "valid_incomplete",
      detailDa: "Værdien er rigtig, men udtrykket er endnu ikke ganget ud og samlet. Fortsæt med at reducere.",
    };
  }

  return { result: "correct", detailDa: "Rigtigt." };
}
