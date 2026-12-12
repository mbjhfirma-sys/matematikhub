import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatKr } from "./money-format";
import { annuityFutureValue } from "@/lib/math/annuity";

/**
 * annuity.savings-future-value.v1 — HF-MAT-C-24-03 ("Annuitetsopsparing").
 * A genuinely new skill (no existing family performs annuity-style
 * future-value computation): equal deposits made at the END of each
 * period, each earning rente for a DIFFERENT number of periods
 * depending on when it was paid in — the lesson's own central point.
 * Two templates, both from the manuscript's own worked example:
 * "totalFV" (the opsparing's total slutbeløb) and "singleDeposit" (how
 * much ONE specific numbered deposit alone has grown to by the end).
 */

export type AnnuitySavingsFutureValueParams = { template: "totalFV" | "singleDeposit"; y: number; ratePercent: number; n: number; depositNumber?: number };

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): AnnuitySavingsFutureValueParams {
  const template = rng() < 0.5 ? "totalFV" : "singleDeposit";
  const y = randInt(rng, 5, 40) * 100; // 500–4.000 kr.
  const ratePercent = randInt(rng, 2, 8);
  const n = randInt(rng, 2, 5);
  const depositNumber = template === "singleDeposit" ? randInt(rng, 1, n) : undefined;
  return { template, y, ratePercent, n, depositNumber };
}

function validateParams(params: AnnuitySavingsFutureValueParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.y) || params.y <= 0) issues.push("y must be a positive integer");
  if (!Number.isInteger(params.ratePercent) || params.ratePercent <= 0) issues.push("ratePercent must be a positive integer");
  if (!Number.isInteger(params.n) || params.n < 2) issues.push("n must be an integer of at least 2 — a single deposit is not an annuity");
  if (params.template === "singleDeposit") {
    if (!params.depositNumber || params.depositNumber < 1 || params.depositNumber > params.n) issues.push("depositNumber must be between 1 and n");
  }
  return issues;
}

export const annuitySavingsFutureValueFamily: ExerciseFamilyDefinition<AnnuitySavingsFutureValueParams, DecimalField> = {
  familyId: "annuity.savings-future-value.v1",
  generatorVersion: "annuity-savings-future-value-v1",
  supportedLessonCodes: ["HF-MAT-C-24-03"],
  requiredConcepts: ["annuitetsopsparing", "hver-indbetaling-faar-rente-i-forskellig-antal-perioder"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  generateParams(rng: Rng): AnnuitySavingsFutureValueParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("annuity.savings-future-value.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // "totalFV" is recomputed by SUMMING every individual deposit's own
  // grown value in a loop — a genuinely different derivation than the
  // closed-form geometric-series formula `buildAnswerKey` uses.
  // "singleDeposit" is recomputed via Math.exp(k·ln(1+r)) instead of
  // Math.pow — a different standard-library code path, the same
  // discipline `exponential-function.evaluate.v1` already established.
  referenceCheck(params, answerKey) {
    const rate = params.ratePercent / 100;
    if (params.template === "totalFV") {
      let sum = 0;
      for (let k = 1; k <= params.n; k++) sum += params.y * Math.pow(1 + rate, params.n - k);
      return verifyByRecomputation(answerKey.expected, sum, 0.5, "annuity.savings-future-value.v1 (totalFV)");
    }
    const periodsGrown = params.n - (params.depositNumber ?? 0);
    const viaExpLog = params.y * Math.exp(periodsGrown * Math.log(1 + rate));
    return verifyByRecomputation(answerKey.expected, viaExpLog, 0.5, "annuity.savings-future-value.v1 (singleDeposit)");
  },

  buildPromptDa(params) {
    const base = `Der indbetales ${formatKr(params.y)} ved slutningen af hvert år i ${params.n} år på en opsparing med en fast rente på ${params.ratePercent} % pr. år. Der er ingen startkapital og ingen gebyrer.`;
    if (params.template === "totalFV") return `${base} Beregn opsparingens samlede værdi ved slutningen af år ${params.n}, lige efter den sidste indbetaling.`;
    const ordinal = ["første", "anden", "tredje", "fjerde", "femte"][(params.depositNumber ?? 1) - 1] ?? `${params.depositNumber}.`;
    return `${base} Beregn, hvor meget den ${ordinal} indbetaling ALENE er vokset til ved slutningen af år ${params.n}.`;
  },

  buildAnswerKey(params): DecimalField {
    const rate = params.ratePercent / 100;
    if (params.template === "totalFV") {
      return { kind: "decimal", expected: Math.round(annuityFutureValue(params.y, rate, params.n) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.5 };
    }
    const periodsGrown = params.n - (params.depositNumber ?? 0);
    return { kind: "decimal", expected: Math.round(params.y * Math.pow(1 + rate, periodsGrown) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.5 };
  },

  buildExplanationDa(params) {
    const rate = params.ratePercent / 100;
    if (params.template === "totalFV") {
      const rows = Array.from({ length: params.n }, (_, i) => {
        const k = i + 1;
        const grown = params.y * Math.pow(1 + rate, params.n - k);
        return `indbetaling ${k} vokser i ${params.n - k} år til ${formatKr(grown)}`;
      });
      const total = annuityFutureValue(params.y, rate, params.n);
      return `${rows.join("; ")} Summen af alle indbetalingernes fremskrevne værdi er ${formatKr(total)}`;
    }
    const periodsGrown = params.n - (params.depositNumber ?? 0);
    const grown = params.y * Math.pow(1 + rate, periodsGrown);
    return `Indbetaling ${params.depositNumber} sker ved slutningen af år ${params.depositNumber}, og får derfor rente i ${periodsGrown} år indtil slutningen af år ${params.n}. Værdien er ${formatKr(params.y)} · ${(1 + rate).toFixed(2).replace(".", ",")}^${periodsGrown} = ${formatKr(grown)}`;
  },

  buildHintsDa(params) {
    if (params.template === "totalFV") return ["Hver indbetaling får rente i et FORSKELLIGT antal perioder. Fremskriv hver indbetaling til slutningen, og læg dem sammen — eller brug annuitetsformlen direkte."];
    return ["Find ud af, hvor mange år der går fra DENNE indbetaling til slutningen af opsparingen, og fremskriv kun denne ene indbetaling så mange år."];
  },

  // A plausible, named mistake on "totalFV": using simple, non-compounding
  // arithmetic (antal indbetalinger gange beløbet, with no rente at all —
  // the manuscript's own explicitly-named r=0 special case) instead of
  // the real annuity formula.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "totalFV") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const simpleSum = params.y * params.n;
    if (Math.abs(num - simpleSum) < 0.5) {
      return `Det ligner, du har lagt indbetalingerne sammen UDEN rente (${params.n} · ${formatKr(params.y)} = ${formatKr(simpleSum)}). Men hver indbetaling får rente, så længe den står på kontoen — brug annuitetsformlen, eller fremskriv hver indbetaling for sig.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "totalFV", y: 1000, ratePercent: 5, n: 3 }, // manuscript: 3152,50
      { template: "singleDeposit", y: 1000, ratePercent: 5, n: 3, depositNumber: 1 }, // manuscript: 1102,50
      { template: "singleDeposit", y: 1000, ratePercent: 5, n: 3, depositNumber: 2 }, // manuscript: 1050
      { template: "singleDeposit", y: 1000, ratePercent: 5, n: 3, depositNumber: 3 }, // manuscript: 1000
    ];
  },
};
