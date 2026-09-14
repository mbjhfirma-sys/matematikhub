import { solve, simplify } from "@cortex-js/compute-engine";

export type ValidationResult =
  | "correct"
  | "valid_incomplete"
  | "arithmetic_slip"
  | "invalid_transformation"
  | "uncertain";

/**
 * Solves `latex` for x via Compute Engine and classifies what came back:
 * exactly one numeric root (a genuine linear equation), several roots (a
 * higher-degree equation snuck in — e.g. an accidental x²), or none
 * (unparseable, or no "x" to solve for). Empirically verified: solve()
 * returns [] rather than throwing on unparseable input, and returns plain
 * JS numbers for simple roots — see the exploration this was built from.
 */
// solve()/simplify() can return rich boxed-expression objects rather than
// plain MathJSON, even for a simple number — confirmed empirically: typeof
// the raw return is "object", but it carries a toJSON() that unboxes
// correctly. Round-tripping through JSON is the reliable way to get plain
// numbers/strings/arrays regardless of which internal shape came back.
function unbox(value: unknown): unknown {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

function getRootInfo(latex: string): { rootCount: number; root: number | null } {
  try {
    const solutions = unbox(solve(latex, "x"));
    if (!Array.isArray(solutions)) return { rootCount: 0, root: null };
    if (solutions.length === 1 && typeof solutions[0] === "number") {
      return { rootCount: 1, root: solutions[0] };
    }
    return { rootCount: solutions.length, root: null };
  } catch {
    return { rootCount: -1, root: null };
  }
}

/** True only for an equation already in "x = <number>" or "<number> = x" form. */
function isSolvedForm(latex: string): boolean {
  const parts = latex.split("=");
  if (parts.length !== 2) return false;
  try {
    const lhs = unbox(simplify(parts[0]));
    const rhs = unbox(simplify(parts[1]));
    return (
      (lhs === "x" && typeof rhs === "number") ||
      (rhs === "x" && typeof lhs === "number")
    );
  } catch {
    return false;
  }
}

export type ValidationOutcome = {
  result: ValidationResult;
  // Stays honest by construction: either a general rule that's always true,
  // or the student's own submitted value echoed back — never a claim about
  // what they specifically did wrong (that would exceed what this "reliable
  // subset" validator actually knows).
  detailDa: string;
};

const DETAIL_DA: Record<Exclude<ValidationResult, "arithmetic_slip">, string> = {
  correct: "Rigtigt.",
  valid_incomplete: "Gyldigt trin — men ligningen er endnu ikke løst for x. Fortsæt.",
  invalid_transformation:
    "Denne omskrivning giver ikke længere den samme ligning. Husk: det du gør ved den ene side, skal du også gøre ved den anden.",
  uncertain:
    "Kunne ikke tolkes som en ligning — prøv at skrive den med et lighedstegn, fx “x=4”.",
};

/**
 * Validates one step of a student's working on a linear equation
 * (ax + b = c) against the equation's true solution. Deliberately narrow —
 * this is the "reliable subset" for skill A06, not a general equation
 * validator. See src/lib/db/schema/practice.ts's ValidationResult enum for
 * where this classification is persisted.
 */
export function validateLinearEquationStep(input: {
  studentStepLatex: string;
  correctSolutionX: number;
}): ValidationOutcome {
  const trimmed = input.studentStepLatex.trim();
  if (!trimmed.includes("=")) {
    return { result: "uncertain", detailDa: DETAIL_DA.uncertain };
  }

  const { rootCount, root } = getRootInfo(trimmed);

  if (rootCount === -1 || rootCount === 0) {
    // Compute Engine couldn't confidently process this at all — say so
    // honestly rather than guessing it's wrong.
    return { result: "uncertain", detailDa: DETAIL_DA.uncertain };
  }

  if (rootCount > 1) {
    // More than one root means this is no longer a linear equation in x
    // (e.g. an x² term was introduced) — a structurally different equation,
    // not an arithmetic error within the same one.
    return { result: "invalid_transformation", detailDa: DETAIL_DA.invalid_transformation };
  }

  const matchesTrueSolution =
    root !== null && Math.abs(root - input.correctSolutionX) < 1e-9;

  if (matchesTrueSolution) {
    return isSolvedForm(trimmed)
      ? { result: "correct", detailDa: DETAIL_DA.correct }
      : { result: "valid_incomplete", detailDa: DETAIL_DA.valid_incomplete };
  }

  // Still a well-formed linear equation (exactly one root), just the wrong
  // one — the most plausible explanation is a mechanical/arithmetic mistake
  // rather than a structurally invalid transformation.
  return {
    result: "arithmetic_slip",
    detailDa: `Dette giver x = ${root}. Sæt værdien ind i den oprindelige ligning — stemmer begge sider?`,
  };
}
