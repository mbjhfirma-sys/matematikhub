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
export type DecimalField = { kind: "decimal"; expected: number; decimalPlaces: number; absoluteTolerance: number };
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
function extractVariables(...exprs: string[]): string[] {
  const vars = new Set<string>();
  for (const expr of exprs) {
    const withoutCommands = expr.replace(/\\[a-zA-Z]+/g, " ");
    for (const m of withoutCommands.matchAll(/[a-zA-Z]/g)) vars.add(m[0]);
  }
  return vars.size ? [...vars] : ["x"];
}

function numericEquivalentOverSamples(studentExpr: string, expectedExpr: string, variables: string[]): boolean {
  const a = safeParse(studentExpr);
  const b = safeParse(expectedExpr);
  if (!a || !b) return false;
  const diff = ce().box(["Subtract", a, b]);
  const samplePoints = [0, 1, 2, -1, 0.5];
  for (const s of samplePoints) {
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
      if (!value.isEqual(ce().box(0))) return false;
    } catch {
      return false;
    }
  }
  return true;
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
      const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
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
      return { correct: numericEquivalentOverSamples(studentValue, field.expected, variables) };
    }

    case "equation": {
      if (typeof studentValue !== "string" || !studentValue.includes("=")) {
        return { correct: false, reason: "Skriv svaret som en ligning med et lighedstegn." };
      }
      const parts = studentValue.split("=");
      if (parts.length !== 2) return { correct: false, reason: "Forventede præcis ét lighedstegn." };
      const [studentLhs, studentRhs] = parts;
      const vars = extractVariables(studentValue, field.lhs, field.rhs);
      const direct =
        numericEquivalentOverSamples(studentLhs, field.lhs, vars) && numericEquivalentOverSamples(studentRhs, field.rhs, vars);
      if (direct) return { correct: true };
      if (field.allowSideSwap) {
        const swapped =
          numericEquivalentOverSamples(studentLhs, field.rhs, vars) && numericEquivalentOverSamples(studentRhs, field.lhs, vars);
        if (swapped) return { correct: true };
      }
      return { correct: false, reason: "Ligningen matcher ikke det forventede trin (tjek om du har lavet den rigtige omskrivning)." };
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
