import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * function-model.domain-boundary.v1 — HF-MAT-C-09-11 ("Relevante
 * intervaller og grafvinduer"). Matches the manuscript's own vandtank
 * worked example exactly: a quantity starts at a known amount and
 * decreases at a constant rate; the model stops making sense once it
 * would go negative. The family asks for that boundary — the practical
 * domain's own upper limit — rather than a bare "solve ax+b=0," since
 * the lesson's real point is connecting the algebra to WHEN a model
 * stops applying, not the algebra in isolation (already covered by
 * HF-MAT-C-05 and HF-MAT-C-09-09).
 */
type ScenarioKind = { nounDa: string; unitDa: string; verbDa: string };

const SCENARIOS: readonly ScenarioKind[] = [
  { nounDa: "en vandtank", unitDa: "liter", verbDa: "løber ud af" },
  { nounDa: "en opsparing", unitDa: "kroner", verbDa: "bruges af" },
];

export type FunctionModelDomainParams = { scenario: ScenarioKind; startAmount: number; ratePerUnit: number; boundaryT: number };

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): FunctionModelDomainParams {
  const scenario = pick(rng, SCENARIOS);
  const boundaryT = randInt(rng, 4, 20);
  const ratePerUnit = randInt(rng, 2, 10) * 5;
  const startAmount = ratePerUnit * boundaryT;
  return { scenario, startAmount, ratePerUnit, boundaryT };
}

function validateParams(params: FunctionModelDomainParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.boundaryT) || params.boundaryT <= 0) issues.push("boundaryT must be a positive integer");
  if (params.startAmount !== params.ratePerUnit * params.boundaryT) issues.push("startAmount must equal ratePerUnit*boundaryT exactly");
  return issues;
}

export const functionModelDomainBoundaryFamily: ExerciseFamilyDefinition<FunctionModelDomainParams, DecimalField> = {
  familyId: "function-model.domain-boundary.v1",
  generatorVersion: "function-model-domain-boundary-v1",
  supportedLessonCodes: ["HF-MAT-C-09-11"],
  requiredConcepts: ["relevant-interval-for-en-praktisk-model", "model-ophoerer-med-at-give-mening"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionModelDomainParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-model.domain-boundary.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyEquationBySubstitution(`${params.startAmount}-${params.ratePerUnit}*x=0`, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    return `${params.scenario.nounDa[0].toUpperCase()}${params.scenario.nounDa.slice(1)} indeholder ${params.startAmount} ${params.scenario.unitDa}. Der ${params.scenario.verbDa} den med ${params.ratePerUnit} ${params.scenario.unitDa} pr. tidsenhed. Modellen er M(t) = ${params.startAmount}-${params.ratePerUnit}·t, hvor t er antal tidsenheder. Hvor mange tidsenheder går der, før modellen ikke længere giver mening (M(t)=0)?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.boundaryT, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return `Sæt M(t)=0: ${params.startAmount}-${params.ratePerUnit}·t = 0. Læg ${params.ratePerUnit}·t til på begge sider: ${params.startAmount} = ${params.ratePerUnit}·t. Dividér med ${params.ratePerUnit}: t = ${params.boundaryT}. Det relevante interval for modellen er derfor [0; ${params.boundaryT}] — for t større end ${params.boundaryT} giver forskriften et negativt tal, som ikke betyder noget i denne sammenhæng.`;
  },

  buildHintsDa(params) {
    return [`Sæt udtrykket lig med 0: ${params.startAmount}-${params.ratePerUnit}·t = 0, og løs for t.`];
  },

  // The lesson's own explicit warning: the forskrift CAN be evaluated
  // beyond the boundary, but the result doesn't mean anything — a
  // student confusing "can calculate" with "makes sense" might answer
  // with the (negative) model value at some arbitrary t beyond the
  // boundary rather than solving for the boundary itself. Concretely
  // detectable: answering with the model's own startAmount (mistaking
  // "how much there is now" for "how long it lasts").
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.startAmount === params.boundaryT) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (Math.abs(num - params.startAmount) < 1e-9) {
      return `Det ligner, du har svaret med startmængden (${params.startAmount}) i stedet for at løse ligningen for t. Opgaven spørger, hvor LÆNGE det tager, ikke hvor meget der er fra starten.`;
    }
    return undefined;
  },
};
