import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.factor-from-two-points.v1 — HF-MAT-C-11-09
 * ("Beregning af fremskrivningsfaktor ud fra to punkter"). The formula
 * a=(y2/y1)^(1/(x2-x1)) is mathematically the SAME n-th-root method
 * `interest-formula.find-rate.v1` (HF-MAT-C-08-06) already implements
 * for r=(K/K0)^(1/n)-1 (since a=1+r), but that family's prompt is
 * hardwired to a banking/rente framing; this lesson's own manuscript
 * uses a generic two-point framing with no money involved — new family,
 * same proven n-th-root computation. `a` is drawn from a curated set of
 * exact rationals (never a messier fraction), so the answer is always an
 * exact decimal, not an approximation the student would have to round.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialFactorFromTwoPointsParams = { x1: number; y1: number; x2: number; y2: number; a: number };

const CURATED_FACTORS = [2, 3, 0.5, 1.5] as const;

function buildCandidate(rng: Rng): ExponentialFactorFromTwoPointsParams {
  const a = pick(rng, CURATED_FACTORS);
  const dx = randInt(rng, 1, 3);
  const x1 = randInt(rng, -3, 2);
  const x2 = x1 + dx;
  // a=0,5/1,5 (denominator 2) need y1 divisible by 2^dx (up to 2^3=8) to
  // keep y2 an exact integer; a=2/3 (denominator 1) have no such need.
  const y1 = a === 2 || a === 3 ? randInt(rng, 2, 20) : randInt(rng, 1, 10) * 8;
  const y2 = y1 * Math.pow(a, dx);
  return { x1, y1, x2, y2, a };
}

function validateParams(params: ExponentialFactorFromTwoPointsParams): string[] {
  const issues: string[] = [];
  if (params.x1 >= params.x2) issues.push("x1 must be strictly less than x2");
  if (params.y1 <= 0 || params.y2 <= 0) issues.push("both y-values must be positive");
  if (params.a <= 0) issues.push("a must be positive");
  // Tolerance-based, not strict equality: a*^dx in binary floating point
  // is not always exactly representable (e.g. 200*1,2^3 computes to
  // 345,59999999999997, not exactly 345,6) — boundaryParams deliberately
  // uses such "real" decimal values (the manuscript's own example), so
  // this must accept them, not just the curated-integer draws
  // buildCandidate happens to produce.
  const expectedY2 = params.y1 * Math.pow(params.a, params.x2 - params.x1);
  if (Math.abs(params.y2 - expectedY2) > 1e-6 * Math.max(1, Math.abs(expectedY2))) issues.push("y2 must equal y1*a^(x2-x1), within floating-point tolerance");
  if (params.y2 > 2000) issues.push("y2 kept to a readable size");
  return issues;
}

function formatFactorDa(a: number): string {
  return a.toString().replace(".", ",");
}

export const exponentialFunctionFactorFromTwoPointsFamily: ExerciseFamilyDefinition<ExponentialFactorFromTwoPointsParams, DecimalField> = {
  familyId: "exponential-function.factor-from-two-points.v1",
  generatorVersion: "exponential-function-factor-from-two-points-v1",
  supportedLessonCodes: ["HF-MAT-C-11-09"],
  requiredConcepts: ["forhold-y-vaerdier-er-samlet-vaekst", "n-te-rod-for-enheds-faktor"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialFactorFromTwoPointsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.factor-from-two-points.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes a via Math.exp(ln(y2/y1)/(x2-x1)) — a genuinely different
  // standard-library code path than buildAnswerKey's own Math.pow-based
  // derivation (there isn't one here — a IS the generating parameter —
  // but this still independently confirms the two points actually
  // produce that exact a, catching a generator bug in y1/y2 themselves).
  referenceCheck(params, answerKey) {
    const dx = params.x2 - params.x1;
    const recovered = Math.exp(Math.log(params.y2 / params.y1) / dx);
    return verifyNumericExpressionValue(`${recovered}`, answerKey.expected, 1e-6);
  },

  buildPromptDa(params) {
    return `Punkterne (${params.x1}, ${formatFactorDa(params.y1)}) og (${params.x2}, ${formatFactorDa(params.y2)}) ligger på grafen for en eksponentiel funktion. Bestem fremskrivningsfaktoren a.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.a, decimalPlaces: 2, absoluteTolerance: 1e-6 };
  },

  buildExplanationDa(params) {
    const dx = params.x2 - params.x1;
    const ratio = params.y2 / params.y1;
    const rootWord = dx === 1 ? "" : dx === 2 ? "kvadratroden af " : dx === 3 ? "kubikroden af " : `den ${dx}. rod af `;
    // Rounded to 6 decimals before display (not just comma-ified) — an
    // uncurated boundary `a` (e.g. 1/3) can make this ratio a genuinely
    // repeating decimal (1/9 = 0.1111111111111111), which would otherwise
    // leak raw float noise into the explanation.
    // `a` itself is displayed to 2 decimals (not via formatFactorDa's bare
    // toString) because an uncurated boundary `a` (e.g. 1/3) is a genuine
    // repeating JS float — matching the 2-decimal precision buildAnswerKey
    // actually grades to, not the full 16-digit float.
    return `Forholdet mellem y-værdierne er ${formatFactorDa(params.y2)}/${formatFactorDa(params.y1)} = ${ratio.toFixed(6).replace(".", ",")}. Det er den SAMLEDE vækst over ${dx} x-enhed${dx === 1 ? "" : "er"}. Fremskrivningsfaktoren for én enhed er ${rootWord}dette forhold: a = ${params.a.toFixed(2).replace(".", ",")}.`;
  },

  // Caught during Claude-Code review: the dx===1 branch previously left
  // a dangling "tag den dette forhold" (the root-description fragment
  // emptied out but the surrounding "den ... af" wrapper stayed) —
  // broken Danish grammar. dx=1 needs its own complete sentence, not an
  // emptied-out fragment of the general case.
  buildHintsDa(params) {
    const dx = params.x2 - params.x1;
    if (dx === 1) return ["Beregn forholdet y₂/y₁ — med kun 1 x-enhed mellem punkterne ER dette forhold allerede fremskrivningsfaktoren for én x-enhed."];
    return [`Beregn forholdet y₂/y₁, og tag den ${dx}. rod (den rod, der svarer til afstanden mellem x-værdierne, her ${dx}) af dette forhold for at finde fremskrivningsfaktoren for én x-enhed.`];
  },

  // A plausible specific slip: using the SAMLEDE vækstfaktor (the raw
  // ratio, before taking the root) as if it were already a — only
  // reported when that's actually a different value (dx != 1).
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const dx = params.x2 - params.x1;
    if (dx === 1) return undefined;
    const ratio = params.y2 / params.y1;
    if (ratio === params.a) return undefined;
    if (Math.abs(num - ratio) < 1e-9) {
      return `Det ligner, du har svaret med den SAMLEDE vækstfaktor over hele intervallet (${ratio.toFixed(6).replace(".", ",")}) i stedet for fremskrivningsfaktoren for ÉN x-enhed. Du skal tage den ${dx}. rod af forholdet, fordi afstanden mellem punkterne er ${dx} x-enheder.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { x1: 2, y1: 200, x2: 5, y2: 345.6, a: 1.2 },
      { x1: -1, y1: 9, x2: 1, y2: 1, a: 1 / 3 },
    ];
  },
};
