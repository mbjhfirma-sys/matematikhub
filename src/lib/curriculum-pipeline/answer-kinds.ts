import { ComputeEngine, type BoxedExpression } from "@cortex-js/compute-engine";

/**
 * Grading for the 8 answer-field kinds used by the supplied curriculum
 * content package (Mathhub_Complete_Curriculum_Package, 2026-11-28) —
 * mirrors that package's own verify.py check_field()/val() semantics, but
 * as a real-time student grader (verify.py explicitly says it is not one:
 * "This is NOT a production student grader. Only trusted local authored
 * strings are passed to SymPy. Never parse untrusted input this way.").
 * Student input here is therefore handled defensively throughout — a
 * malformed or adversarial submission must grade as incorrect/uncertain,
 * never throw and never silently pass.
 */

let engine: ComputeEngine | undefined;
function ce(): ComputeEngine {
  engine ??= new ComputeEngine();
  return engine;
}

export type RationalField = { kind: "rational"; numerator: number; denominator: number };
export type DecimalField = {
  kind: "decimal";
  expected: number;
  decimalPlaces: number;
  absoluteTolerance: number;
  /**
   * Subscription-based QA directive §2 — when the LEARNING OBJECTIVE
   * itself is "did you round/express this to exactly N decimals" (e.g.
   * rounding.precision.v1), the generic tolerance below is actively
   * wrong: `absoluteTolerance + half a unit at decimalPlaces` was built
   * to forgive a student's own rounding of an otherwise-correct
   * computed value, but that same slack also ACCEPTS an unrounded or
   * over-precise submission (confirmed: "4,461" and "4,464" both passed
   * against an expected 4,46). Set this true ONLY for families where
   * precision is the point; every other decimal-kind family keeps the
   * original tolerant (approximate-answer) behavior (directive's own
   * "preserve tolerance-based numerical grading where appropriate for
   * other mathematical questions") — but even that tolerant path rejects
   * a malformed submission ("20abc", "20/7") outright now rather than
   * letting `parseFloat` silently read its valid numeric prefix and
   * ignore the rest (2026-12-12 independent-audit finding).
   */
  strictPrecision?: boolean;
};
export type ExpressionField = { kind: "expression"; expected: string };
export type EquationField = { kind: "equation"; lhs: string; rhs: string; allowSideSwap: boolean };
export type CategoricalField = { kind: "categorical"; accepted: string[]; caseInsensitive: boolean };
export type OrderedListField = { kind: "ordered_list"; expected: AnswerField[] };
export type UnorderedSetField = { kind: "unordered_set"; expected: AnswerField[] };
// Free text / proofs / constructions — verify.py's own authoring rule:
// auto_grade is always false for this kind. Never return correct:true here.
export type RubricField = { kind: "rubric" };

export type AnswerField =
  | RationalField
  | DecimalField
  | ExpressionField
  | EquationField
  | CategoricalField
  | OrderedListField
  | UnorderedSetField
  | RubricField;

export type GradeOutcome = { correct: boolean; needsHumanReview?: boolean; reason?: string };

function safeParse(latex: string) {
  try {
    const expr = ce().parse(latex);
    return expr.isValid ? expr : null;
  } catch {
    return null;
  }
}

/** Structural soundness only (parseable, non-degenerate) — not a
 * re-derivation of the authored answer from its generating parameters,
 * which this module has no access to. Used by the curriculum pipeline's
 * deterministic gate (src/lib/curriculum-pipeline/validate.ts). */
export function answerFieldStructuralIssues(field: AnswerField, path: string): string[] {
  switch (field.kind) {
    case "rational":
      return field.denominator === 0 ? [`${path}: denominator is 0`] : [];
    case "expression":
      return safeParse(field.expected) ? [] : [`${path}: expected expression does not parse`];
    case "equation": {
      const issues: string[] = [];
      if (!safeParse(field.lhs)) issues.push(`${path}: lhs does not parse`);
      if (!safeParse(field.rhs)) issues.push(`${path}: rhs does not parse`);
      return issues;
    }
    case "categorical":
      return field.accepted.length === 0 ? [`${path}: no accepted values`] : [];
    case "ordered_list":
    case "unordered_set":
      return field.expected.length === 0
        ? [`${path}: empty ${field.kind}`]
        : field.expected.flatMap((f, i) => answerFieldStructuralIssues(f, `${path}[${i}]`));
    case "decimal":
    case "rubric":
      return [];
  }
}

/** Finds the real variable symbols in a set of LaTeX strings, instead of
 * checking a fixed `["x","y","a","b","c","d"]` guess — a real bug this
 * caught: the package's own content uses `A`, `K`, `P`, `r`, `s`, `t`, `v`
 * too (area, principal, rate, distance, time, velocity), and the fixed list
 * silently left those unsubstituted, making any such field ungradeable as
 * correct for any student answer, ever. Strips LaTeX commands (`\frac`,
 * `\sqrt`, ...) first so their letters aren't mistaken for variables. */
export function extractVariables(...exprs: string[]): string[] {
  const vars = new Set<string>();
  for (const expr of exprs) {
    const withoutCommands = expr.replace(/\\[a-zA-Z]+/g, " ");
    for (const m of withoutCommands.matchAll(/[a-zA-Z]/g)) vars.add(m[0]);
  }
  return vars.size ? [...vars] : ["x"];
}

/**
 * Critical validation audit (section 6): "numerical sampling alone must
 * not be treated as mathematical proof of symbolic equivalence... when
 * the validator cannot reliably establish correctness, return an honest
 * uncertain result rather than guessing." Numerical sampling remains the
 * underlying technique (a real symbolic-equality engine covering every
 * case this curriculum's own expressions can take — nested radicals,
 * logarithms, piecewise domains — is a substantially larger undertaking
 * than this pass's scope), but two real gaps are closed:
 *
 * 1. A sample point landing outside either expression's domain (division
 *    by zero, log of a negative number, …) previously made the WHOLE
 *    check fail — even for the exact correct answer, if the correct
 *    answer and the student's happened to share that one domain
 *    exclusion. Now that point is simply skipped (not treated as
 *    evidence either way), and more sample points are tried than are
 *    strictly needed, so losing a few to domain exclusions is expected,
 *    not fatal.
 * 2. If too few sample points end up evaluating successfully on both
 *    sides to say anything reliable (fewer than MIN_SUCCESSFUL_SAMPLES),
 *    this now returns "uncertain" instead of silently defaulting to
 *    either true or false — the caller surfaces that as `needsHumanReview`
 *    (the same honest "awaiting manual review" signal rubric fields
 *    already use), never a confident grade it didn't actually earn.
 *
 * A single sample point where BOTH sides evaluate to a genuine, finite,
 * differing number is still conclusive — real algebraic non-equivalence
 * doesn't need many points to prove, only one.
 */
export type SymbolicEquivalence = "equivalent" | "different" | "uncertain";

const SAMPLE_POINTS = [0, 1, 2, -1, 0.5, 3, -2, 1.5];
const MIN_SUCCESSFUL_SAMPLES = 4;

/** Exported for `quality/reference-checks.ts` — reuses this exact, already-
 * proven symbolic-equivalence engine (the same one every student's
 * expression/equation submission is graded against) as the independent
 * oracle for a FAMILY's own claimed answer, instead of re-implementing
 * numeric sampling a second time. */
export function numericEquivalentOverSamples(studentExpr: string, expectedExpr: string, variables: string[]): SymbolicEquivalence {
  const a = safeParse(studentExpr);
  const b = safeParse(expectedExpr);
  if (!a || !b) return "different";
  const diff = ce().box(["Subtract", a, b]);
  let successfulSamples = 0;
  for (const s of SAMPLE_POINTS) {
    const subs: Record<string, BoxedExpression> = {};
    // Every distinct variable used to get the SAME value `s` — fine for
    // the common single-variable case (kept byte-identical here: index 0
    // still gets exactly `s`), but for a genuinely multi-variable formula
    // (e.g. isolating h in "h = A/b") it collapsed A and b to the same
    // number, including 0 at the first sample point — a real division-
    // by-zero that silently failed even the EXACT correct answer (caught
    // by this module's own test suite). It could just as easily have
    // produced a false POSITIVE instead: "A+b" and "2A" agree at every
    // sample point whenever A and b are forced equal. Offsetting each
    // variable beyond the first by a distinct, non-zero amount fixes
    // both failure modes without changing single-variable behavior at all.
    variables.forEach((v, i) => {
      subs[v] = ce().number(i === 0 ? s : s + i * 1.3);
    });
    try {
      const value = diff.subs(subs).N();
      // Outside the domain of one side or the other at this point (a
      // division by zero, log of a negative number, …) — not evidence of
      // anything, since a CORRECT answer can legitimately share the same
      // domain exclusion as the expected one. Compute-engine represents
      // this as a non-finite value (Infinity/ComplexInfinity/NaN) rather
      // than always throwing, so this check is necessary even when `.N()`
      // itself doesn't throw.
      if (value.isFinite !== true) continue;
      successfulSamples++;
      if (!value.isEqual(ce().box(0))) return "different";
    } catch {
      continue;
    }
  }
  if (successfulSamples < MIN_SUCCESSFUL_SAMPLES) return "uncertain";
  return "equivalent";
}

/**
 * Evaluates whether `lhsExpr = rhsExpr` holds at one SPECIFIC value of
 * `variable` — substituting into the PARSED expression tree (so "3x"'s
 * already-structural multiplication is preserved), not splicing text
 * into the surface string (which breaks on bare adjacency like the text
 * "3(5)", ambiguous between multiplication and function application).
 * Exported for `quality/reference-checks.ts`'s equation-back-substitution
 * check — a single concrete point, not the multi-sample equivalence-as-
 * function check `numericEquivalentOverSamples` performs.
 */
export function substitutionSatisfiesEquation(lhsExpr: string, rhsExpr: string, variable: string, value: number): "satisfied" | "not_satisfied" | "could_not_evaluate" {
  const lhs = safeParse(lhsExpr);
  const rhs = safeParse(rhsExpr);
  if (!lhs || !rhs) return "could_not_evaluate";
  try {
    const diff = ce()
      .box(["Subtract", lhs, rhs])
      .subs({ [variable]: ce().number(value) })
      .N();
    if (diff.isFinite !== true) return "could_not_evaluate";
    return diff.isEqual(ce().box(0)) ? "satisfied" : "not_satisfied";
  } catch {
    return "could_not_evaluate";
  }
}

/**
 * Evaluates a plain numeric expression (ASCII `+ - * /`, `{}`-braced
 * exponents, `\sqrt{}`/`\frac{}{}` where needed) via this exact same
 * compute-engine parse/evaluate path. Exported for
 * `quality/reference-checks.ts`'s `verifyNumericExpressionValue` — a
 * general-purpose CAS parser is a structurally different code path than
 * any family's own hand-written JS arithmetic (a `switch` over operators,
 * a closed-form formula, ...), so reusing it as a second oracle catches a
 * real bug in the latter. Returns null (never throws) for anything that
 * doesn't parse to a finite real number — callers must treat that as "the
 * check could not run," not as a failure of the family being checked.
 */
export function evaluateNumericExpression(expr: string): number | null {
  const parsed = safeParse(expr);
  if (!parsed) return null;
  try {
    const n = parsed.N();
    return n.isFinite === true ? n.re : null;
  } catch {
    return null;
  }
}

function combineAnd(a: SymbolicEquivalence, b: SymbolicEquivalence): SymbolicEquivalence {
  if (a === "different" || b === "different") return "different";
  if (a === "uncertain" || b === "uncertain") return "uncertain";
  return "equivalent";
}

function combineOr(a: SymbolicEquivalence, b: SymbolicEquivalence): SymbolicEquivalence {
  if (a === "equivalent" || b === "equivalent") return "equivalent";
  if (a === "uncertain" || b === "uncertain") return "uncertain";
  return "different";
}

/** Projects a SymbolicEquivalence onto the plain correct/needsHumanReview
 * shape every other answer kind already returns — "uncertain" becomes the
 * same honest "awaiting manual review" signal a rubric field uses, never
 * a guessed true or false. */
function equivalenceToOutcome(result: SymbolicEquivalence, wrongReasonDa: string): GradeOutcome {
  if (result === "equivalent") return { correct: true };
  if (result === "uncertain") {
    return { correct: false, needsHumanReview: true, reason: "Kunne ikke afgøres med sikkerhed — afventer manuel bedømmelse." };
  }
  return { correct: false, reason: wrongReasonDa };
}

/** Parses a student's plain-number-or-fraction string into an exact
 * [numerator, denominator], or null if it isn't one — never throws. */
function parseExactRational(input: string): [number, number] | null {
  const trimmed = input.trim().replace(",", ".");
  if (/^-?\d+$/.test(trimmed)) return [parseInt(trimmed, 10), 1];
  const fractionMatch = trimmed.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (fractionMatch) {
    const num = parseInt(fractionMatch[1], 10);
    const den = parseInt(fractionMatch[2], 10);
    if (den === 0) return null;
    return [num, den];
  }
  const decimalMatch = trimmed.match(/^-?\d+\.\d+$/);
  if (decimalMatch) {
    const [intPart, fracPart] = trimmed.split(".");
    const den = 10 ** fracPart.length;
    const num = parseInt(intPart.replace("-", ""), 10) * den + parseInt(fracPart, 10);
    return [trimmed.startsWith("-") ? -num : num, den];
  }
  return null;
}

/** Strict Danish-decimal parsing for precision-locked answers — unlike
 * `parseFloat`, a trailing non-numeric tail ("4,46abc") is rejected
 * outright rather than silently truncated to its valid numeric prefix. */
function parseStrictDanishDecimal(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^-?\d+([.,]\d+)?$/.test(trimmed)) return null;
  const value = Number(trimmed.replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

/** Only floating-point representation noise (e.g. 4.46 stored as
 * 4.459999999999999…) is forgiven here — never human rounding slack,
 * which is the entire thing `strictPrecision` exists to NOT forgive. */
const STRICT_PRECISION_EPSILON = 1e-6;

/**
 * The reusable strict rounding/precision grading contract (subscription-
 * based QA directive §2). A submission is correct only if it (a) parses
 * as a genuine number with no garbage tail, (b) carries no MORE decimal
 * precision than `field.decimalPlaces` asks for (a trailing zero adds no
 * precision — "4,460" and "4,46" scale to the identical integer — but a
 * non-zero digit beyond the requested precision, "4,461", does, and is
 * rejected even though it is numerically close to the rounded answer:
 * being close to the rounded value is not the same as being the rounded
 * value, which is the entire point of a rounding exercise), and (c) its
 * rounded value matches the answer key's.
 */
function gradeStrictDecimal(field: DecimalField, studentValue: unknown): GradeOutcome {
  if (typeof studentValue !== "string" && typeof studentValue !== "number") {
    return { correct: false, reason: "Forventede et decimaltal." };
  }
  const parsed = parseStrictDanishDecimal(String(studentValue));
  if (parsed === null) return { correct: false, reason: "Kunne ikke tolkes som et decimaltal." };

  const scale = 10 ** field.decimalPlaces;
  const scaledValue = parsed * scale;
  const roundedScaledValue = Math.round(scaledValue);
  if (Math.abs(scaledValue - roundedScaledValue) > STRICT_PRECISION_EPSILON) {
    return {
      correct: false,
      reason: `Svaret skal angives med præcis ${field.decimalPlaces} decimal${field.decimalPlaces === 1 ? "" : "er"} — ikke mere.`,
    };
  }

  const expectedScaled = Math.round(field.expected * scale);
  if (roundedScaledValue === expectedScaled) return { correct: true };
  if (expectedScaled !== 0 && roundedScaledValue === -expectedScaled) {
    return { correct: false, reason: "Størrelsen er rigtig, men fortegnet er forkert — tjek om svaret skal være positivt eller negativt." };
  }
  return { correct: false };
}

export function gradeAnswerField(field: AnswerField, studentValue: unknown): GradeOutcome {
  switch (field.kind) {
    case "rubric":
      // Never auto-graded — always routed to human/rubric review, exactly
      // as the source package's own authoring rule requires.
      return { correct: false, needsHumanReview: true, reason: "Fritekst/bevis kræver manuel bedømmelse." };

    case "rational": {
      if (typeof studentValue !== "string" && typeof studentValue !== "number") {
        return { correct: false, reason: "Forventede et tal eller en brøk." };
      }
      const parsed = parseExactRational(String(studentValue));
      if (!parsed) return { correct: false, reason: "Kunne ikke tolkes som et eksakt tal eller en brøk." };
      const [n, d] = parsed;
      // Cross-multiplication compares the two fractions exactly without
      // needing either side pre-reduced to lowest terms.
      if (n * field.denominator === field.numerator * d) return { correct: true };
      // Misconception-specific feedback (educational-quality audit): a
      // right-magnitude-wrong-sign answer is a specific, common mistake
      // (e.g. forgetting a negative exponent doesn't make the RESULT
      // negative) — worth naming directly rather than a generic retry
      // message, and this check is generic enough to help every family
      // using this answer kind, not just one.
      if (n !== 0 && field.numerator !== 0 && Math.abs(n) * field.denominator === Math.abs(field.numerator) * d) {
        return { correct: false, reason: "Størrelsen er rigtig, men fortegnet er forkert — tjek om svaret skal være positivt eller negativt." };
      }
      return { correct: false };
    }

    case "decimal": {
      if (field.strictPrecision) return gradeStrictDecimal(field, studentValue);
      let num: number;
      if (typeof studentValue === "number") {
        num = studentValue;
      } else {
        // A garbage tail ("20abc", "20/7") must be rejected outright, not
        // silently truncated to its valid numeric prefix by `parseFloat` —
        // the same defect `gradeStrictDecimal` already guards against, now
        // closed here too. Approximate grading (the tolerance below) still
        // forgives legitimate rounding slack; it must never forgive input
        // that isn't a number in the first place.
        const parsed = parseStrictDanishDecimal(String(studentValue));
        if (parsed === null) return { correct: false, reason: "Kunne ikke tolkes som et decimaltal." };
        num = parsed;
      }
      if (!Number.isFinite(num)) return { correct: false, reason: "Kunne ikke tolkes som et decimaltal." };
      const tolerance = field.absoluteTolerance + 0.5 * 10 ** -field.decimalPlaces;
      if (Math.abs(num - field.expected) <= tolerance) return { correct: true };
      if (field.expected !== 0 && Math.abs(num - -field.expected) <= tolerance) {
        return { correct: false, reason: "Størrelsen er rigtig, men fortegnet er forkert — tjek om svaret skal være positivt eller negativt." };
      }
      return { correct: false };
    }

    case "expression": {
      if (typeof studentValue !== "string" || !studentValue.trim()) return { correct: false, reason: "Feltet er tomt." };
      const expr = safeParse(studentValue);
      if (!expr) return { correct: false, reason: "Kunne ikke tolkes som et matematisk udtryk." };
      const variables = extractVariables(studentValue, field.expected);
      const result = numericEquivalentOverSamples(studentValue, field.expected, variables);
      return equivalenceToOutcome(result, "Udtrykket matcher ikke det forventede svar.");
    }

    case "equation": {
      if (typeof studentValue !== "string" || !studentValue.includes("=")) {
        return { correct: false, reason: "Skriv svaret som en ligning med et lighedstegn." };
      }
      const parts = studentValue.split("=");
      if (parts.length !== 2) return { correct: false, reason: "Forventede præcis ét lighedstegn." };
      const [studentLhs, studentRhs] = parts;
      const vars = extractVariables(studentValue, field.lhs, field.rhs);
      const direct = combineAnd(
        numericEquivalentOverSamples(studentLhs, field.lhs, vars),
        numericEquivalentOverSamples(studentRhs, field.rhs, vars),
      );
      const overall = field.allowSideSwap
        ? combineOr(
            direct,
            combineAnd(numericEquivalentOverSamples(studentLhs, field.rhs, vars), numericEquivalentOverSamples(studentRhs, field.lhs, vars)),
          )
        : direct;
      return equivalenceToOutcome(overall, "Ligningen matcher ikke det forventede trin (tjek om du har lavet den rigtige omskrivning).");
    }

    case "categorical": {
      if (typeof studentValue !== "string") return { correct: false, reason: "Forventede en tekst/kategori." };
      const normalize = (s: string) => (field.caseInsensitive ? s.trim().toLowerCase() : s.trim());
      const studentNorm = normalize(studentValue);
      return { correct: field.accepted.some((a) => normalize(a) === studentNorm) };
    }

    case "ordered_list": {
      if (!Array.isArray(studentValue) || studentValue.length !== field.expected.length) {
        return { correct: false, reason: `Forventede ${field.expected.length} svar i rækkefølge.` };
      }
      for (let i = 0; i < field.expected.length; i++) {
        const outcome = gradeAnswerField(field.expected[i], studentValue[i]);
        if (!outcome.correct) return { correct: false, reason: `Element ${i + 1} er forkert.` };
      }
      return { correct: true };
    }

    case "unordered_set": {
      if (!Array.isArray(studentValue) || studentValue.length !== field.expected.length) {
        return { correct: false, reason: `Forventede ${field.expected.length} svar (rækkefølgen er ligegyldig).` };
      }
      const remaining = [...field.expected];
      for (const sv of studentValue) {
        const matchIndex = remaining.findIndex((expectedField) => gradeAnswerField(expectedField, sv).correct);
        if (matchIndex === -1) return { correct: false, reason: "Et eller flere svar matcher ikke mængden af forventede svar." };
        remaining.splice(matchIndex, 1);
      }
      return { correct: true };
    }
  }
}
