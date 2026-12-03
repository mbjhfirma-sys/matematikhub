import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * number-line.integer-arithmetic.v1 — HF-MAT-C-01-02 ("Tallinjen og
 * negative tal"). The one family in this chapter that genuinely needs its
 * own visual component rather than the shared plain-numeric widget: the
 * lesson's whole point is visualizing addition/subtraction as movement
 * along a number line, and comparing negative numbers by position rather
 * than digit size. `GeneratedNumberLineExercise.tsx` reads these `params`
 * directly (the same pattern `GeneratedTriangleExercise.tsx` already uses
 * for its own geometry) to draw the line client-side — the shared family
 * contract does not need a generic "visualization" field for this.
 *
 * Two templates: "movement" (start at a point, move by a signed amount —
 * matches the manuscript's own −2+5, 3−5 examples) and "compare" (which of
 * two numbers is larger — matches the manuscript's own −6 vs −2 example,
 * where digit size and position disagree).
 */

export type NumberLineParams =
  | { template: "movement"; start: number; delta: number }
  | { template: "compare"; a: number; b: number };

function buildCandidate(rng: Rng): NumberLineParams {
  if (rng() < 0.5) {
    const start = randInt(rng, -10, 10);
    let delta = randInt(rng, -8, 8);
    if (delta === 0) delta = 1;
    return { template: "movement", start, delta };
  }
  const a = randInt(rng, -10, 10);
  let b = randInt(rng, -10, 10);
  if (b === a) b = a === 10 ? a - 1 : a + 1;
  return { template: "compare", a, b };
}

function computeValue(params: NumberLineParams): number {
  return params.template === "movement" ? params.start + params.delta : Math.max(params.a, params.b);
}

function validateParams(params: NumberLineParams): string[] {
  const issues: string[] = [];
  if (params.template === "movement" && params.delta === 0) issues.push("delta must not be zero");
  if (params.template === "compare" && params.a === params.b) issues.push("a and b must differ");
  if (params.template === "movement" && Math.abs(params.start + params.delta) > 20) issues.push("result out of a reasonable number-line range");
  return issues;
}

function formatSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const numberLineIntegerArithmeticFamily: ExerciseFamilyDefinition<NumberLineParams, DecimalField> = {
  familyId: "number-line.integer-arithmetic.v1",
  generatorVersion: "number-line-integer-v1",
  supportedLessonCodes: ["HF-MAT-C-01-02"],
  requiredConcepts: ["tallinje", "positive-og-negative-tal", "stoerrelse-efter-position"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): NumberLineParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("number-line.integer-arithmetic.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // "compare" has no independently-derivable formula beyond the max
  // operation itself (there's no second oracle for "which number is
  // larger" other than comparison) — recomputed via a fresh comparison
  // written here, independent of `computeValue`'s own ternary.
  referenceCheck(params, answerKey) {
    const recomputed = params.template === "movement" ? params.start + params.delta : params.a > params.b ? params.a : params.b;
    return verifyByRecomputation(answerKey.expected, recomputed, 1e-9, `number-line.integer-arithmetic.${params.template}`);
  },

  buildPromptDa(params) {
    if (params.template === "movement") {
      return `Brug tallinjen: start ved ${formatSigned(params.start)} og udregn ${formatSigned(params.start)} ${params.delta < 0 ? "−" : "+"} ${Math.abs(params.delta)}.`;
    }
    return `Hvilket af de to tal er størst: ${formatSigned(params.a)} eller ${formatSigned(params.b)}?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    if (params.template === "movement") {
      const direction = params.delta > 0 ? "til højre" : "til venstre";
      return `Start ved ${params.start} og flyt ${Math.abs(params.delta)} skridt ${direction} på tallinjen. Du lander på ${value}.`;
    }
    return `${value} ligger længst til højre på tallinjen, så ${value} er størst — selvom afstanden til nul ikke altid afgør hvilket tal der er størst.`;
  },

  buildHintsDa(params) {
    if (params.template === "movement") return ["Positive tal flytter til højre, negative tal flytter til venstre."];
    return ["Jo længere til højre et tal ligger på tallinjen, desto større er det — uanset tallenes cifre."];
  },

  /**
   * Two real, detectable misconceptions, matching this lesson's own
   * manuscript concepts almost verbatim: "compare" — judging size by
   * digit magnitude instead of tallinje position (the manuscript's own
   * named example: "−1 er større end −4, selvom 4 > 1"); "movement" —
   * moving the wrong direction (treating the signed delta's sign as the
   * opposite of what it means). Both detected by recomputing the exact
   * alternative a student following that specific wrong rule would reach,
   * never by guessing from the raw wrongness alone.
   */
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;

    if (params.template === "movement") {
      const correct = params.start + params.delta;
      if (num === correct) return undefined;
      const flippedDirection = params.start - params.delta;
      if (num === flippedDirection) {
        return `Det ligner, du er gået i den forkerte retning på tallinjen — ${params.delta < 0 ? "et minus betyder bevægelse til venstre" : "et plus betyder bevægelse til højre"}, ikke omvendt.`;
      }
      return undefined;
    }

    const correct = Math.max(params.a, params.b);
    if (num === correct) return undefined;
    const byDigitSize = Math.abs(params.a) > Math.abs(params.b) ? params.a : params.b;
    if (num === byDigitSize && byDigitSize !== correct) {
      return `Det ligner, du har valgt ${byDigitSize}, fordi cifferet ${Math.abs(byDigitSize)} er størst — men på tallinjen ligger ${correct} længere til højre, så ${correct} er det største tal.`;
    }
    return undefined;
  },
};
