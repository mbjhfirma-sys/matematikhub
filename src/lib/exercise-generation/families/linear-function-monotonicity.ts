import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * linear-function.classify-monotonicity.v1 — HF-MAT-C-10-04 ("Voksende,
 * aftagende og konstante funktioner"). The manuscript's own central point
 * is that only the SIGN of a decides the classification, never b's sign —
 * a real, deliberately-reachable share of generated instances therefore
 * pairs a positive a with a negative b (e.g. f(x)=3x-10, still voksende),
 * the lesson's own named counter-example, so the generic "looks negative
 * overall" misreading is directly exercised, not just the easy cases.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type MonotonicityParams = { a: number; b: number };
export type MonotonicityClass = "voksende" | "aftagende" | "konstant";

function classify(a: number): MonotonicityClass {
  if (a > 0) return "voksende";
  if (a < 0) return "aftagende";
  return "konstant";
}

function buildCandidate(rng: Rng): MonotonicityParams {
  const b = randInt(rng, -10, 10);
  // Roughly 1 in 6 draws is the constant case (a=0) — common enough to be
  // genuinely practiced, not so common it crowds out the voksende/
  // aftagende distinction the lesson spends most of its time on.
  if (rng() < 1 / 6) return { a: 0, b };
  let a = randInt(rng, -6, 6);
  if (a === 0) a = 3;
  return { a, b };
}

function validateParams(): string[] {
  return [];
}

function coefficientTerm(a: number): string {
  if (a === 1) return "x";
  if (a === -1) return "−x";
  return `${a}x`;
}

function lineLabel(a: number, b: number): string {
  if (a === 0) return `${b}`;
  const term = coefficientTerm(a);
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

export const linearFunctionMonotonicityFamily: ExerciseFamilyDefinition<MonotonicityParams, CategoricalField> = {
  familyId: "linear-function.classify-monotonicity.v1",
  generatorVersion: "linear-function-monotonicity-v1",
  supportedLessonCodes: ["HF-MAT-C-10-04"],
  requiredConcepts: ["voksende-aftagende-konstant", "fortegn-paa-a"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): MonotonicityParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams().length === 0) return candidate;
    }
    throw new Error("linear-function.classify-monotonicity.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // No numeric formula to re-derive — the classification IS the
  // comparison a>0/a<0/a=0, recomputed here from the raw param directly
  // (never read back from buildAnswerKey's own string), which is exactly
  // what guards against buildAnswerKey silently returning the wrong label.
  referenceCheck(params, answerKey) {
    const recomputed = classify(params.a);
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `classify-monotonicity: a=${params.a} independently classifies as "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `Er den lineære funktion f(x) = ${lineLabel(params.a, params.b)} voksende, aftagende eller konstant?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [classify(params.a)], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const cls = classify(params.a);
    if (cls === "konstant") return `a = 0, så funktionsværdien er den samme (${params.b}) for alle x — funktionen er konstant.`;
    if (cls === "voksende") return `a = ${params.a} > 0, så funktionsværdien stiger, når x stiger — funktionen er voksende. Det afgøres kun af fortegnet på a, uanset hvad b er.`;
    return `a = ${params.a} < 0, så funktionsværdien falder, når x stiger — funktionen er aftagende. Det afgøres kun af fortegnet på a, uanset hvad b er.`;
  },

  buildHintsDa() {
    return ["Se kun på fortegnet på a — b afgør ikke, om funktionen vokser, aftager eller er konstant."];
  },

  // The lesson's own named trap: a positive a with a negative-looking b
  // (e.g. 3x-10) is still voksende. A student who answers "aftagende"
  // for such an instance has very plausibly judged by b's sign instead
  // of a's — only flagged when that is actually what's going on.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (typeof studentValue !== "string") return undefined;
    const studentNorm = studentValue.trim().toLowerCase();
    const correct = classify(params.a);
    if (studentNorm === correct) return undefined;
    const byBSign: MonotonicityClass | null = params.b > 0 ? "voksende" : params.b < 0 ? "aftagende" : null;
    if (byBSign && byBSign !== correct && studentNorm === byBSign) {
      return `Det ligner, du har kigget på fortegnet på b (${params.b}) i stedet for a (${params.a}) — det er ALTID fortegnet på a, der afgør, om funktionen er voksende, aftagende eller konstant.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 0, b: 0 },
      { a: 1, b: -10 },
      { a: -1, b: 10 },
      { a: 3, b: -10 },
    ];
  },
};
