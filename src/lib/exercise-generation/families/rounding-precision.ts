import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * rounding.precision.v1 — HF-MAT-C-01-07 ("Afrunding og præcision").
 *
 * The number to round is generated as an exact integer count of
 * thousandths (`thousandths`, so the real value is `thousandths/1000`) and
 * the rounding DECISION is made with integer arithmetic on that count —
 * never by inspecting a JS floating-point number's digits. This sidesteps
 * a real floating-point trap the manuscript's own example exposes: 2.995
 * is not exactly representable as a double (it is stored as
 * 2.99499999999999988...), so naively checking "is the next digit ≥ 5" on
 * the float itself can silently round the wrong way. Working from the
 * integer thousandths count avoids that entirely; the float division only
 * happens once, at the very end, purely for display/comparison, where the
 * grader's own tolerance already absorbs the negligible representation
 * error.
 */

export type RoundingPrecisionParams = { thousandths: number; targetDecimals: 1 | 2 };

function buildCandidate(rng: Rng): RoundingPrecisionParams {
  const wholePart = randInt(rng, 0, 20);
  const d1 = randInt(rng, 0, 9);
  const d2 = randInt(rng, 0, 9);
  const d3 = randInt(rng, 0, 9);
  const thousandths = wholePart * 1000 + d1 * 100 + d2 * 10 + d3;
  const targetDecimals = (rng() < 0.5 ? 1 : 2) as 1 | 2;
  return { thousandths, targetDecimals };
}

/** Rounds an exact thousandths-count to 1 or 2 decimals using only integer
 * arithmetic (round-half-up, matching the lesson's own stated rule) — the
 * result is still expressed as a plain JS number for downstream display/
 * grading, but the ROUNDING decision never touches a float. */
function roundThousandths(thousandths: number, targetDecimals: 1 | 2): number {
  if (targetDecimals === 2) {
    const hundredths = Math.floor(thousandths / 10);
    const droppedDigit = thousandths % 10;
    const roundedHundredths = hundredths + (droppedDigit >= 5 ? 1 : 0);
    return roundedHundredths / 100;
  }
  const tenths = Math.floor(thousandths / 100);
  const droppedPart = thousandths % 100;
  const roundedTenths = tenths + (droppedPart >= 50 ? 1 : 0);
  return roundedTenths / 10;
}

/**
 * Independent re-derivation of the SAME rounding decision via digit-array
 * carry propagation — structurally different from `roundThousandths`'s
 * floor/mod arithmetic trick, so a bug in one would not automatically
 * reproduce in the other. Deliberately NOT "round the float via
 * Math.round" as the oracle — the module's own doc comment explains why
 * that naive approach gets exactly the pathological boundary cases
 * (2,995 → 3,00) wrong, which would make it a false, not a genuine,
 * independent check for precisely the risk this family exists to guard
 * against.
 */
function roundThousandthsViaDigitCarry(thousandths: number, targetDecimals: 1 | 2): number {
  const wholePart = Math.floor(thousandths / 1000);
  const frac = thousandths % 1000;
  const fracDigits = [Math.floor(frac / 100), Math.floor((frac % 100) / 10), frac % 10];
  const kept = fracDigits.slice(0, targetDecimals);
  let carry = fracDigits[targetDecimals] >= 5 ? 1 : 0;
  for (let i = kept.length - 1; i >= 0 && carry > 0; i--) {
    kept[i] += carry;
    carry = kept[i] >= 10 ? 1 : 0;
    if (carry) kept[i] -= 10;
  }
  const fracValue = kept.reduce((acc, d, i) => acc + d / Math.pow(10, i + 1), 0);
  return wholePart + carry + fracValue;
}

function validateParams(params: RoundingPrecisionParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.thousandths) || params.thousandths < 0) issues.push("thousandths must be a non-negative integer");
  if (params.targetDecimals !== 1 && params.targetDecimals !== 2) issues.push("targetDecimals must be 1 or 2");
  return issues;
}

function formatOriginal(thousandths: number): string {
  const wholePart = Math.floor(thousandths / 1000);
  const frac = thousandths % 1000;
  return `${wholePart},${String(frac).padStart(3, "0")}`;
}

function formatRounded(value: number, decimals: 1 | 2): string {
  return value.toFixed(decimals).replace(".", ",");
}

const MAX_GENERATION_ATTEMPTS = 20;

export const roundingPrecisionFamily: ExerciseFamilyDefinition<RoundingPrecisionParams, DecimalField> = {
  familyId: "rounding.precision.v1",
  generatorVersion: "rounding-precision-v1",
  supportedLessonCodes: ["HF-MAT-C-01-07"],
  requiredConcepts: ["afrundingsregel", "eksakt-vs-tilnaermet-vaerdi"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RoundingPrecisionParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("rounding.precision.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = roundThousandthsViaDigitCarry(params.thousandths, params.targetDecimals);
    return verifyByRecomputation(answerKey.expected, recomputed, 1e-9, "rounding.precision.v1 (digit-carry variant)");
  },

  buildPromptDa(params) {
    const unit = params.targetDecimals === 1 ? "1 decimal" : "2 decimaler";
    return `Afrund ${formatOriginal(params.thousandths)} til ${unit}.`;
  },

  buildAnswerKey(params): DecimalField {
    return {
      kind: "decimal",
      expected: roundThousandths(params.thousandths, params.targetDecimals),
      decimalPlaces: params.targetDecimals,
      absoluteTolerance: 0,
      // The entire point of this family is "did you round to EXACTLY this
      // many decimals" — the generic tolerant grader (half a unit at
      // decimalPlaces) accepted an unrounded "4,461" as if it were the
      // correctly-rounded "4,46", which defeated the lesson (subscription-
      // based QA directive §2).
      strictPrecision: true,
    };
  },

  buildExplanationDa(params) {
    const rounded = roundThousandths(params.thousandths, params.targetDecimals);
    const decidingDigit = params.targetDecimals === 2 ? params.thousandths % 10 : Math.floor((params.thousandths % 100) / 10);
    const roundsUp = decidingDigit >= 5;
    return `Se på det første ciffer du vil fjerne: det er ${decidingDigit}. ${roundsUp ? "Da det er 5 eller derover, rundes den sidste decimal op." : "Da det er under 5, beholdes den sidste decimal uændret."} ${formatOriginal(params.thousandths)} ≈ ${formatRounded(rounded, params.targetDecimals)}.`;
  },

  buildHintsDa() {
    return ["Kig på cifferet lige efter den decimal, du vil beholde. Er det 5 eller derover, rundes op — ellers beholdes decimalen uændret."];
  },

  // Deliberate mathematical boundary cases (subscription-based QA
  // directive §3), not left to chance via randomly-seeded sampling — a
  // random seed could run for a long time without ever hitting "the
  // dropped digit is exactly 5" or "rounding carries across a whole-
  // number digit", both real, manuscript-cited risk points for this
  // specific lesson (2,995 → 3,00 is the manuscript's own example).
  boundaryParams(): RoundingPrecisionParams[] {
    return [
      { thousandths: 2995, targetDecimals: 2 }, // 2,995 → 3,00 — carries across the hundredths AND the whole-number digit
      { thousandths: 1995, targetDecimals: 1 }, // 1,995 → 2,0 — same carry, 1-decimal target
      { thousandths: 9995, targetDecimals: 2 }, // 9,995 → 10,00 — carries into a NEW whole-number digit
      { thousandths: 0, targetDecimals: 2 }, // the zero boundary
      { thousandths: 1005, targetDecimals: 2 }, // the dropped digit is exactly 5, no other digit involved
    ];
  },
};
