/**
 * Exact rational arithmetic — every fraction family in chapter 02
 * ("Brøkregning") routes its addition/subtraction/multiplication/division
 * and its simplification through these functions instead of touching
 * JavaScript's `number` division directly, so a result is never produced
 * by approximating with floats (CLAUDE.md: never use floating-point
 * approximations as the sole authority for exact fraction calculations —
 * the same discipline `rounding-precision.ts` already applies via integer
 * "thousandths" arithmetic, generalized here to arbitrary rationals).
 */

export type Fraction = { readonly n: number; readonly d: number }; // d is always > 0

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

/** Normalizes sign so the denominator is always positive — the sign of
 * the value lives entirely on the numerator. */
export function makeFraction(numerator: number, denominator: number): Fraction {
  if (denominator === 0) throw new Error("fraction denominator cannot be 0");
  return denominator < 0 ? { n: -numerator, d: -denominator } : { n: numerator, d: denominator };
}

export function reduceFraction(f: Fraction): Fraction {
  const divisor = gcd(f.n, f.d);
  return { n: f.n / divisor, d: f.d / divisor };
}

export function isFullyReduced(f: Fraction): boolean {
  return gcd(f.n, f.d) === 1;
}

export function addFractions(a: Fraction, b: Fraction): Fraction {
  return reduceFraction(makeFraction(a.n * b.d + b.n * a.d, a.d * b.d));
}

export function subtractFractions(a: Fraction, b: Fraction): Fraction {
  return reduceFraction(makeFraction(a.n * b.d - b.n * a.d, a.d * b.d));
}

export function multiplyFractions(a: Fraction, b: Fraction): Fraction {
  return reduceFraction(makeFraction(a.n * b.n, a.d * b.d));
}

/** Throws on division by the zero fraction — callers generate operands so
 * this never happens for real exercises, not a student-facing error path. */
export function divideFractions(a: Fraction, b: Fraction): Fraction {
  if (b.n === 0) throw new Error("fraction division: divisor is 0");
  return reduceFraction(makeFraction(a.n * b.d, a.d * b.n));
}

/** Cross-multiplication — exact for any two fractions, reduced or not. */
export function fractionsEqual(a: Fraction, b: Fraction): boolean {
  return a.n * b.d === b.n * a.d;
}

export function fractionToDecimal(f: Fraction): number {
  return f.n / f.d;
}

/** The least common denominator two fractions would be rewritten to before
 * their numerators can be combined — this codebase's addition/subtraction
 * explanations always name this value (matching the lesson's own "find den
 * mindste fællesnævner" method, not a naive d1·d2 product). */
export function leastCommonDenominator(a: Fraction, b: Fraction): number {
  return lcm(a.d, b.d);
}

/** Plain-text "n/d", or just "n" for a whole number — used in prompts and
 * explanations, never in the answer-key itself. */
export function formatFraction(f: Fraction): string {
  return f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`;
}

/** "w n/d"-style mixed number for |value| > 1, matching the manuscript's
 * own "5/4 svarer til 1 og 1/4" phrasing. */
export function formatMixedNumber(f: Fraction): string {
  const r = reduceFraction(f);
  const whole = Math.trunc(r.n / r.d);
  const remainder = Math.abs(r.n % r.d);
  if (remainder === 0) return `${whole}`;
  if (whole === 0) return formatFraction(r);
  return `${whole} ${remainder}/${r.d}`;
}

/**
 * The answer-key shape for "give this fraction in lowest terms" tasks
 * (simplification, and every arithmetic result that should be reduced) —
 * distinct from `answer-kinds.ts`'s `RationalField`, which grades by VALUE
 * equivalence (any correct equivalent fraction passes). Here the exact
 * reduced terms are part of the task itself, so an unreduced-but-equal
 * answer must be rejected with feedback that says so, not silently
 * accepted. `numerator`/`denominator` must already be in lowest terms with
 * denominator > 0 — every family's `buildAnswerKey` is responsible for
 * that, the same way `reduceFraction` normalizes any raw pair.
 */
export type ExactFractionAnswerKey = { kind: "exact-fraction"; numerator: number; denominator: number };

export type FractionGradeOutcome = { correct: boolean; reason?: string };

/** Parses a plain "n/d" or whole-number student string into an exact
 * [numerator, denominator] pair, preserving it UNREDUCED — never throws. */
export function parseFractionInput(input: string): [number, number] | null {
  const trimmed = input.trim();
  if (/^-?\d+$/.test(trimmed)) return [parseInt(trimmed, 10), 1];
  const match = trimmed.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  if (!match) return null;
  const n = parseInt(match[1], 10);
  const d = parseInt(match[2], 10);
  if (d === 0) return null;
  return [n, d];
}

export function gradeExactFraction(expected: ExactFractionAnswerKey, studentInput: string): FractionGradeOutcome {
  const parsed = parseFractionInput(studentInput);
  if (!parsed) return { correct: false, reason: "Skriv svaret som en brøk, fx \"2/3\", eller som et helt tal." };
  const [n, d] = parsed;
  if (d === 0) return { correct: false, reason: "Nævneren må ikke være 0." };

  // Deliberately NOT reduced before this comparison — reducing the
  // student's own input first would always match (any numerically-equal
  // fraction reduces to the same canonical form), which defeats the
  // entire point of grading exact terms. Compare the raw submitted terms
  // against the expected (already-reduced) terms directly.
  const student = makeFraction(n, d);
  const expectedFraction = makeFraction(expected.numerator, expected.denominator);
  if (!fractionsEqual(student, expectedFraction)) {
    return { correct: false, reason: "Værdien er ikke korrekt." };
  }
  if (student.n !== expectedFraction.n || student.d !== expectedFraction.d) {
    return { correct: false, reason: "Værdien er rigtig, men brøken er ikke forkortet helt endnu." };
  }
  return { correct: true };
}
