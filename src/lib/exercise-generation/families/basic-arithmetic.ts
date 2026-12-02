import { randInt, pick, type Rng } from "../rng";
import type { DifficultyLevel, ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * basic-arithmetic.four-operations.v1 — HF-MAT-C-01-03 ("De fire
 * regningsarter"). Generates a single addition/subtraction/multiplication/
 * division exercise with positive and negative whole numbers, deliberately
 * staying inside this lesson's own scope: the lesson-context's
 * `excludedConcepts` names "fortegnsregler ... med to negative tal" as the
 * NEXT lesson's territory (HF-MAT-C-01-04) — so this generator never
 * produces a multiplication/division where both operands are negative,
 * even though it freely mixes one negative operand with addition/
 * subtraction (the manuscript's own −4+3, −4−3 examples).
 *
 * The answer key is a plain `DecimalField` (reused from the existing
 * curriculum-pipeline grader, `answer-kinds.ts`) with `decimalPlaces: 0` —
 * every generated instance has an exact whole-number answer, so the
 * grader's own small decimal-place tolerance is enough.
 */

type Operation = "+" | "−" | "·" | "÷";
const OPERATIONS: readonly Operation[] = ["+", "−", "·", "÷"];

export type BasicArithmeticParams = { a: number; op: Operation; b: number };

/**
 * Directive J item 4's "structural, not just bigger numbers" difficulty:
 * "foundational" restricts to +/− only — the lesson manuscript's own
 * gentlest opening shapes, before the harder ×/÷ sign rule is even in
 * play. "standard" is every operation — this family's original,
 * unparameterized behavior, unchanged by adding this parameter.
 * "challenge" forces ×/÷ specifically: the sign rule for multiplication
 * and division is genuinely harder to reason about than for addition/
 * subtraction (this lesson's own next operations in difficulty, not the
 * next LESSON's scope — still never both operands negative, same as
 * every other tier), with a slightly wider magnitude range on top of
 * that structural change, not instead of it.
 */
function buildCandidate(rng: Rng, difficulty: DifficultyLevel): BasicArithmeticParams {
  const opPool: readonly Operation[] = difficulty === "foundational" ? ["+", "−"] : difficulty === "challenge" ? ["·", "÷"] : OPERATIONS;
  const op = pick(rng, opPool);
  const magnitudeCap = difficulty === "challenge" ? 15 : 12;

  if (op === "+" || op === "−") {
    // One operand may be negative (matches the manuscript's −4±3 style);
    // never both, to keep this visually close to the manuscript's own
    // examples rather than drifting into HF-MAT-C-01-04's harder territory.
    const a = randInt(rng, -15, 20);
    const bothPositive = rng() < 0.5;
    const b = bothPositive ? randInt(rng, 1, 20) : randInt(rng, -20, -1);
    return { a, op, b };
  }

  if (op === "·") {
    const magA = randInt(rng, 1, magnitudeCap);
    const magB = randInt(rng, 1, magnitudeCap);
    const aNegative = rng() < 0.5;
    // Never both negative — that is HF-MAT-C-01-04's scope, not this lesson's.
    const a = aNegative ? -magA : magA;
    const b = aNegative ? magB : rng() < 0.5 ? -magB : magB;
    return { a, op, b };
  }

  // Division: construct from a clean integer quotient so the result is
  // always exact (this chapter has not taught fraction results yet).
  const divisor = randInt(rng, 2, magnitudeCap);
  const quotientMag = randInt(rng, 1, magnitudeCap);
  const aNegative = rng() < 0.5;
  const b = aNegative ? -divisor : divisor;
  const quotient = rng() < 0.5 ? -quotientMag : quotientMag;
  const a = quotient * b;
  // Never both negative (divisor and dividend same sign but both negative
  // would mean a negative quotient from two negatives — excluded here).
  if (a < 0 && b < 0) return { a: -a, op, b };
  return { a, op, b };
}

function computeValue(params: BasicArithmeticParams): number {
  switch (params.op) {
    case "+":
      return params.a + params.b;
    case "−":
      return params.a - params.b;
    case "·":
      return params.a * params.b;
    case "÷":
      return params.a / params.b;
  }
}

function validateParams(params: BasicArithmeticParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.a) || !Number.isInteger(params.b)) issues.push("a and b must be whole numbers");
  if (params.op === "÷" && params.b === 0) issues.push("division by zero");
  if ((params.op === "·" || params.op === "÷") && params.a < 0 && params.b < 0) {
    issues.push("both operands negative for ×/÷ is outside HF-MAT-C-01-03's scope (belongs to HF-MAT-C-01-04)");
  }
  if (issues.length > 0) return issues;
  const value = computeValue(params);
  if (params.op === "÷" && !Number.isInteger(value)) issues.push("division does not produce a whole number");
  return issues;
}

function formatSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const basicArithmeticFourOperationsFamily: ExerciseFamilyDefinition<BasicArithmeticParams, DecimalField> = {
  familyId: "basic-arithmetic.four-operations.v1",
  generatorVersion: "basic-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-01-03"],
  requiredConcepts: ["de-fire-regningsarter", "modsatte-regningsarter"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext, difficulty: DifficultyLevel = "standard"): BasicArithmeticParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, difficulty);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("basic-arithmetic.four-operations.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const opText = { "+": "+", "−": "-", "·": "*", "÷": "/" }[params.op];
    return verifyNumericExpressionValue(`(${params.a})${opText}(${params.b})`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `Udregn: ${formatSigned(params.a)} ${params.op} ${formatSigned(params.b)}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    const a = formatSigned(params.a);
    const b = formatSigned(params.b);
    // Each Danish verb has its own correct word order — "lægge sammen"
    // and "trække fra" are particle verbs that split around their
    // object (the particle goes AFTER both operands, not fused into the
    // verb before them, which is what a single generic "Her {opName} du
    // A og B" template got wrong for every operation except "·"); "÷"
    // takes "med", not "og", as its connecting preposition.
    const sentence = {
      "+": `Her lægger du ${a} og ${b} sammen`,
      "−": `Her trækker du ${b} fra ${a}`,
      "·": `Her ganger du ${a} og ${b}`,
      "÷": `Her dividerer du ${a} med ${b}`,
    }[params.op];
    return `${sentence}. ${a} ${params.op} ${b} = ${value}.`;
  },

  buildHintsDa(params) {
    if (params.op === "÷") return [`Spørg: hvilket tal ganget med ${formatSigned(params.b)} giver ${formatSigned(params.a)}?`];
    if (params.op === "·") return [`Forestil dig ${Math.abs(params.a)} ens grupper med ${Math.abs(params.b)} i hver (eller omvendt).`];
    return [`Brug tallinjen: start ved ${formatSigned(params.a)} og bevæg dig i den rigtige retning.`];
  },
};
