import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * population-model.linear-vs-exponential-forecast.v1 — HF-MAT-C-24-07
 * ("Befolkningsvækst og samfundsudvikling"). A genuinely new skill: the
 * lesson's own central point is comparing a LINEAR model (constant
 * absolute yearly change) against an EXPONENTIAL model (constant
 * percentage yearly change) started from the SAME population, and
 * watching the gap between them grow — not just evaluating one model in
 * isolation (`linear-function.model-from-context.v1`/`exponential-
 * function.evaluate.v1` each only ever ask about a single model, never
 * the comparison itself).
 */

export type PopulationForecastParams = { P0: number; d: number; ratePercent: number; x: number; askFor: "linearValue" | "exponentialValue" | "difference" };

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): PopulationForecastParams {
  const P0 = randInt(rng, 5, 50) * 1000; // 5.000–50.000
  const d = randInt(rng, 5, 100) * 10; // 50–1.000 personer/år
  const ratePercent = randInt(rng, 1, 5);
  const x = randInt(rng, 1, 30);
  const askFor = (["linearValue", "exponentialValue", "difference"] as const)[randInt(rng, 0, 2)];
  return { P0, d, ratePercent, x, askFor };
}

function validateParams(params: PopulationForecastParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.P0) || params.P0 <= 0) issues.push("P0 must be a positive integer");
  if (!Number.isInteger(params.d) || params.d <= 0) issues.push("d must be a positive integer");
  if (!Number.isInteger(params.ratePercent) || params.ratePercent <= 0) issues.push("ratePercent must be a positive integer");
  if (!Number.isInteger(params.x) || params.x <= 0) issues.push("x must be a positive integer");
  // Matches the manuscript's own consistent narrative: the exponential
  // model is never BEHIND the linear one at the asked x (equal at x=1
  // in the manuscript's own case, ahead from x=2 onward) — a disposable
  // d large enough relative to P0·r would otherwise let the linear
  // model still lead, contradicting the lesson's own "eksponentiel
  // vækst overhaler lineær vækst" point.
  if (exponentialValue(params) < linearValue(params)) issues.push("the exponential model must not be behind the linear model at x — this family only generates the lesson's own 'exponential eventually overtakes' scenario");
  return issues;
}

function linearValue(params: PopulationForecastParams): number {
  return params.P0 + params.d * params.x;
}
function exponentialValue(params: PopulationForecastParams): number {
  return params.P0 * Math.pow(1 + params.ratePercent / 100, params.x);
}

export const populationForecastFamily: ExerciseFamilyDefinition<PopulationForecastParams, DecimalField> = {
  familyId: "population-model.linear-vs-exponential-forecast.v1",
  generatorVersion: "population-model-linear-vs-exponential-forecast-v1",
  supportedLessonCodes: ["HF-MAT-C-24-07"],
  requiredConcepts: ["lineaer-vs-eksponentiel-befolkningsmodel", "konstant-absolut-vs-konstant-procentvis-aendring"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  generateParams(rng: Rng): PopulationForecastParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("population-model.linear-vs-exponential-forecast.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes the LINEAR model via an additive loop (adding d, x times)
  // instead of direct multiplication, and the EXPONENTIAL model via
  // Math.exp(x·ln(1+r)) instead of Math.pow — both genuinely different
  // code paths than buildAnswerKey's own direct formulas, and directly
  // mirror the lesson's own "year-by-year vs. formula" narrative.
  referenceCheck(params, answerKey) {
    let lin = params.P0;
    for (let i = 0; i < params.x; i++) lin += params.d;
    const rate = params.ratePercent / 100;
    const exp = params.P0 * Math.exp(params.x * Math.log(1 + rate));
    const value = params.askFor === "linearValue" ? lin : params.askFor === "exponentialValue" ? exp : exp - lin;
    return verifyByRecomputation(answerKey.expected, value, 1, `population-model.linear-vs-exponential-forecast.v1 (${params.askFor})`);
  },

  buildPromptDa(params) {
    const base = `En befolkning starter på ${params.P0} personer. En LINEÆR model antager en årlig tilvækst på ${params.d} personer. En EKSPONENTIEL model antager en årlig vækst på ${params.ratePercent} %. Begge modeller starter samme sted.`;
    if (params.askFor === "linearValue") return `${base} Beregn befolkningstallet efter ${params.x} år ifølge den LINEÆRE model.`;
    if (params.askFor === "exponentialValue") return `${base} Beregn befolkningstallet efter ${params.x} år ifølge den EKSPONENTIELLE model.`;
    return `${base} Beregn FORSKELLEN mellem de to modellers befolkningstal efter ${params.x} år (eksponentiel minus lineær).`;
  },

  buildAnswerKey(params): DecimalField {
    const lin = linearValue(params);
    const exp = exponentialValue(params);
    const value = params.askFor === "linearValue" ? lin : params.askFor === "exponentialValue" ? exp : exp - lin;
    return { kind: "decimal", expected: Math.round(value), decimalPlaces: 0, absoluteTolerance: 1 };
  },

  buildExplanationDa(params) {
    const lin = linearValue(params);
    const exp = exponentialValue(params);
    const rate = 1 + params.ratePercent / 100;
    const linExpl = `Lineær model: f(${params.x}) = ${params.P0} + ${params.d}·${params.x} = ${Math.round(lin)}.`;
    const expExpl = `Eksponentiel model: g(${params.x}) = ${params.P0} · ${rate.toFixed(2).replace(".", ",")}^${params.x} ≈ ${Math.round(exp)}.`;
    if (params.askFor === "linearValue") return linExpl;
    if (params.askFor === "exponentialValue") return expExpl;
    return `${linExpl} ${expExpl} Forskellen er ${Math.round(exp)} − ${Math.round(lin)} ≈ ${Math.round(exp - lin)}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "linearValue") return ["Den lineære model lægger det SAMME antal personer til hvert år: f(x) = P0 + d·x."];
    if (params.askFor === "exponentialValue") return ["Den eksponentielle model GANGER med den samme fremskrivningsfaktor hvert år: g(x) = P0·(1+r)^x."];
    return ["Beregn begge modellers befolkningstal for det samme x, og træk den lineære værdi fra den eksponentielle."];
  },

  boundaryParams() {
    return [
      { P0: 10000, d: 200, ratePercent: 2, x: 1, askFor: "linearValue" }, // manuscript: 10200
      { P0: 10000, d: 200, ratePercent: 2, x: 1, askFor: "exponentialValue" }, // manuscript: 10200 (same at x=1)
      { P0: 10000, d: 200, ratePercent: 2, x: 2, askFor: "exponentialValue" }, // manuscript: 10404
      { P0: 10000, d: 200, ratePercent: 2, x: 10, askFor: "linearValue" }, // manuscript: 12000
      { P0: 10000, d: 200, ratePercent: 2, x: 10, askFor: "exponentialValue" }, // manuscript: ≈12190
      { P0: 10000, d: 200, ratePercent: 2, x: 10, askFor: "difference" }, // manuscript: ≈190
      { P0: 10000, d: 200, ratePercent: 2, x: 30, askFor: "linearValue" }, // manuscript: 16000
      { P0: 10000, d: 200, ratePercent: 2, x: 30, askFor: "exponentialValue" }, // manuscript: ≈18114
    ];
  },
};
