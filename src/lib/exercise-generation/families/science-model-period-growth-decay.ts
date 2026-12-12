import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * science-model.period-growth-decay.v1 — HF-MAT-C-24-08 ("Matematik i
 * naturvidenskaben"). A genuinely new skill: a model of the form
 * f(x) = b·factor^(x/p) — a fixed factor applied once per FIXED PERIOD
 * p (not once per unit x, the shape every existing exponential family
 * assumes) — covering both the manuscript's own bacteria-doubling
 * (factor=2) and substance-halving (factor=0,5) examples. "evaluate"
 * computes f at a given x; "solve" finds the x where f(x) reaches a
 * given target, using k (the whole number of periods elapsed) to keep
 * every generated instance an exact power, matching the manuscript's
 * own "16 er to i fjerde" recognize-the-power approach, never a messy
 * logarithm-rounding result.
 */

export type ScienceModelPeriodGrowthDecayParams = { template: "evaluate" | "solve"; b: number; factor: 2 | 0.5; p: number; k: number };

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): ScienceModelPeriodGrowthDecayParams {
  const template = rng() < 0.5 ? "evaluate" : "solve";
  const factor: 2 | 0.5 = rng() < 0.5 ? 2 : 0.5;
  const p = randInt(rng, 2, 6);
  const k = randInt(rng, 1, 5);
  // Keep every generated value a whole number: growth needs b itself
  // whole (any b works, since factor=2 only multiplies); decay needs b
  // divisible by 2^k so repeated halving never produces a fraction.
  const b = factor === 2 ? randInt(rng, 2, 50) * 10 : randInt(rng, 1, 15) * 32;
  return { template, b, factor, p, k };
}

function validateParams(params: ScienceModelPeriodGrowthDecayParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.b) || params.b <= 0) issues.push("b must be a positive integer");
  if (params.factor !== 2 && params.factor !== 0.5) issues.push("factor must be 2 (doubling) or 0.5 (halving)");
  if (!Number.isInteger(params.p) || params.p < 2) issues.push("p must be an integer of at least 2");
  if (!Number.isInteger(params.k) || params.k < 1) issues.push("k must be a positive integer");
  const value = params.b * Math.pow(params.factor, params.k);
  if (!Number.isInteger(value)) issues.push("b·factor^k must stay a whole number — this family only generates exact cases, matching the manuscript's own 'recognize the power' method");
  return issues;
}

export const scienceModelPeriodGrowthDecayFamily: ExerciseFamilyDefinition<ScienceModelPeriodGrowthDecayParams, DecimalField> = {
  familyId: "science-model.period-growth-decay.v1",
  generatorVersion: "science-model-period-growth-decay-v1",
  supportedLessonCodes: ["HF-MAT-C-24-08"],
  requiredConcepts: ["eksponent-er-antal-perioder", "fast-faktor-over-fast-periode"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  generateParams(rng: Rng): ScienceModelPeriodGrowthDecayParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("science-model.period-growth-decay.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // "evaluate" recomputes via Math.exp(k·ln(factor)) instead of
  // Math.pow — a different standard-library code path. "solve"
  // recomputes x via a CONTINUOUS logarithmic solve (x = p·log(target/b)/
  // log(factor)) instead of the "recognize the exact power" method
  // `buildAnswerKey` uses — a genuinely different method entirely.
  referenceCheck(params, answerKey) {
    if (params.template === "evaluate") {
      const viaExpLog = params.b * Math.exp(params.k * Math.log(params.factor));
      return verifyByRecomputation(answerKey.expected, viaExpLog, 0.01, "science-model.period-growth-decay.v1 (evaluate)");
    }
    const target = params.b * Math.pow(params.factor, params.k);
    const x = (params.p * Math.log(target / params.b)) / Math.log(params.factor);
    return verifyByRecomputation(answerKey.expected, x, 0.01, "science-model.period-growth-decay.v1 (solve)");
  },

  buildPromptDa(params) {
    const changeWord = params.factor === 2 ? "fordobles" : "halveres";
    const x = params.k * params.p;
    const model = params.factor === 2 ? `${params.b}·2^(x/${params.p})` : `${params.b}·(1/2)^(x/${params.p})`;
    if (params.template === "evaluate") {
      return `En størrelse starter på ${params.b}, og antallet ${changeWord} hver ${params.p}. time. Modellen er f(x) = ${model}, hvor x er tiden i timer. Beregn f(${x}).`;
    }
    const target = params.b * Math.pow(params.factor, params.k);
    return `En størrelse starter på ${params.b}, og antallet ${changeWord} hver ${params.p}. time. Modellen er f(x) = ${model}, hvor x er tiden i timer. Bestem, efter hvor mange timer modellen når ${target}.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.template === "evaluate") {
      const value = params.b * Math.pow(params.factor, params.k);
      return { kind: "decimal", expected: value, decimalPlaces: 0, absoluteTolerance: 0.5 };
    }
    const x = params.k * params.p;
    return { kind: "decimal", expected: x, decimalPlaces: 0, absoluteTolerance: 0.1 };
  },

  buildExplanationDa(params) {
    const x = params.k * params.p;
    const target = params.b * Math.pow(params.factor, params.k);
    const factorStr = formatNumberDa(params.factor);
    const powStr = formatNumberDa(Math.pow(params.factor, params.k));
    if (params.template === "evaluate") {
      return `Eksponenten er x/${params.p} = ${x}/${params.p} = ${params.k}. ${factorStr} opløftet i ${params.k} er ${powStr}. f(${x}) = ${params.b} · ${powStr} = ${target}.`;
    }
    return `Vi dividerer begge sider med ${params.b}: ${factorStr}^(x/${params.p}) = ${target}/${params.b} = ${powStr}. Da ${powStr} er ${factorStr} opløftet i ${params.k}, må x/${params.p} = ${params.k}. Altså x = ${params.k} · ${params.p} = ${x} timer.`;
  },

  buildHintsDa(params) {
    if (params.template === "evaluate") return ["Eksponenten er x divideret med periodelængden — det fortæller, hvor mange gange faktoren skal bruges."];
    return ["Divider begge sider med startværdien, så står der kun faktoren opløftet i en potens. Genkend tallet som faktoren opløftet i et helt antal perioder."];
  },

  // A plausible, named mistake: using x directly as the exponent instead
  // of x/p — forgetting to divide by the period length, the manuscript's
  // own explicitly flagged point ("Hele brøken x divideret med tre er
  // eksponenten").
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "evaluate") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const x = params.k * params.p;
    const wrongValue = params.b * Math.pow(params.factor, x);
    if (Math.abs(num - wrongValue) < 0.5 && wrongValue !== params.b * Math.pow(params.factor, params.k)) {
      return `Det ligner, du har brugt x (${x}) direkte som eksponent. Men faktoren bruges kun én gang pr. periode på ${params.p} timer — eksponenten skal være x divideret med periodelængden, altså ${params.k}.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "evaluate", b: 200, factor: 2, p: 3, k: 2 }, // manuscript: x=6, f(6)=800
      { template: "solve", b: 200, factor: 2, p: 3, k: 4 }, // manuscript: target 3200, x=12
      { template: "evaluate", b: 80, factor: 0.5, p: 2, k: 2 }, // manuscript: x=4, f(4)=20
    ];
  },
};
