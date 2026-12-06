import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * exponential-function.classify-monotonicity.v1 — HF-MAT-C-11-04
 * ("Voksende og aftagende eksponentielle funktioner"). Directly parallel
 * to `linear-function.classify-monotonicity.v1` (HF-MAT-C-10-04, same
 * `CategoricalField` pattern), but classifying by a>1 / 0<a<1 / a=1
 * instead of the sign of a linear a. A real, deliberately-reachable
 * share of instances draws a as close to 1 as the manuscript's own named
 * example (a=0,97) to exercise the "still aftagende even though close to
 * 1" case, not just the easy ones.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialMonotonicityParams = { a: number; b: number };
export type ExponentialMonotonicityClass = "voksende" | "aftagende" | "konstant";

function classify(a: number): ExponentialMonotonicityClass {
  if (a > 1) return "voksende";
  if (a < 1) return "aftagende";
  return "konstant";
}

function buildCandidate(rng: Rng): ExponentialMonotonicityParams {
  const b = randInt(rng, 2, 20) * 10;
  // Roughly 1 in 6 draws is the constant case (a=1).
  if (rng() < 1 / 6) return { a: 1, b };
  // a is a fremskrivningsfaktor: positive, never 1, kept in a readable
  // range (0,5 to 2,0) via integer hundredths.
  let aHundredths = randInt(rng, 50, 200);
  if (aHundredths === 100) aHundredths = 97; // avoid accidentally re-hitting the constant case here
  return { a: aHundredths / 100, b };
}

function validateParams(params: ExponentialMonotonicityParams): string[] {
  const issues: string[] = [];
  if (params.a <= 0) issues.push("a must be positive");
  if (params.b <= 0) issues.push("b must be positive — classification only applies for a positive begyndelsesværdi");
  return issues;
}

function formatFactor(a: number): string {
  return formatNumberDa(a);
}

export const exponentialFunctionMonotonicityFamily: ExerciseFamilyDefinition<ExponentialMonotonicityParams, CategoricalField> = {
  familyId: "exponential-function.classify-monotonicity.v1",
  generatorVersion: "exponential-function-monotonicity-v1",
  supportedLessonCodes: ["HF-MAT-C-11-04"],
  requiredConcepts: ["voksende-aftagende-konstant-eksponentiel", "fortegn-a-stoerre-eller-mindre-end-1"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialMonotonicityParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.classify-monotonicity.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = classify(params.a);
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `classify-monotonicity: a=${params.a} independently classifies as "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `Er den eksponentielle funktion f(x) = ${params.b}·${formatFactor(params.a)}^x voksende, aftagende eller konstant?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [classify(params.a)], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const cls = classify(params.a);
    if (cls === "konstant") return `a = 1, så a opløftet i x altid er 1, uanset x — funktionsværdien er altid ${params.b}, altså konstant.`;
    if (cls === "voksende") return `a = ${formatFactor(params.a)} er større end 1, så funktionsværdien stiger, når x stiger — funktionen er voksende.`;
    return `a = ${formatFactor(params.a)} er mindre end 1 (men større end 0), så funktionsværdien falder, når x stiger — funktionen er aftagende.`;
  },

  buildHintsDa() {
    return ["Se kun på, om fremskrivningsfaktoren a er større end, mindre end, eller lig med 1 — begyndelsesværdien b afgør ikke retningen."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    if (typeof studentValue !== "string") return undefined;
    const studentNorm = studentValue.trim().toLowerCase();
    const correct = classify(params.a);
    if (studentNorm === correct) return undefined;
    // A plausible specific slip: judging by how far a is from 0 instead of
    // from 1 (e.g. treating a=0,97 as "growing" because it's "close to 1
    // and positive", or misreading any a<1 as automatically small/fading fast).
    if (params.a < 1 && params.a > 0.9 && studentNorm === "voksende") {
      return `a = ${formatFactor(params.a)} er stadig MINDRE end 1 — også selvom det ligger tæt på 1 — så funktionen er aftagende, ikke voksende. Det er kun a>1, der giver vækst.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 1, b: 10 },
      { a: 0.97, b: 500 },
      { a: 2, b: 20 },
    ];
  },
};
