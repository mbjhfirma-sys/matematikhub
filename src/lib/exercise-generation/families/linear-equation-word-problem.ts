import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * linear-equation.word-problem.v1 — HF-MAT-C-05-13 ("Opstilling af
 * ligninger ud fra tekst"). Two templates, both lifted directly from the
 * manuscript's own two worked examples: a rental with a setup fee plus a
 * per-unit rate (bikes/hours), and a per-item price plus a flat group
 * fee (tickets). Scoped to these two linear "a·x + fee = total" shapes —
 * the manuscript's own distinction between a fee per transaction vs. a
 * fee per unit is exactly what the two templates keep separate, not a
 * general word-problem parser.
 */

export type WordProblemParams =
  | { template: "rental"; setupFee: number; ratePerUnit: number; hours: number; unitDa: string; itemDa: string }
  | { template: "tickets"; pricePerTicket: number; groupFee: number; ticketCount: number };

function buildCandidate(rng: Rng): WordProblemParams {
  if (rng() < 0.5) {
    const unitChoice = pick(rng, [
      { unitDa: "time", itemDa: "cykel" },
      { unitDa: "time", itemDa: "scooter" },
      { unitDa: "dag", itemDa: "kajak" },
    ] as const);
    return {
      template: "rental",
      setupFee: randInt(rng, 2, 8) * 10,
      ratePerUnit: randInt(rng, 2, 6) * 5,
      hours: randInt(rng, 2, 10),
      unitDa: unitChoice.unitDa,
      itemDa: unitChoice.itemDa,
    };
  }
  return { template: "tickets", pricePerTicket: randInt(rng, 3, 12) * 10, groupFee: randInt(rng, 1, 5) * 10, ticketCount: randInt(rng, 2, 8) };
}

function validateParams(): string[] {
  return [];
}

function totalPrice(params: WordProblemParams): number {
  return params.template === "rental" ? params.setupFee + params.ratePerUnit * params.hours : params.pricePerTicket * params.ticketCount + params.groupFee;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const linearEquationWordProblemFamily: ExerciseFamilyDefinition<WordProblemParams, DecimalField> = {
  familyId: "linear-equation.word-problem.v1",
  generatorVersion: "linear-equation-word-problem-v1",
  supportedLessonCodes: ["HF-MAT-C-05-13"],
  requiredConcepts: ["vaelg-en-ubekendt", "oversaet-tekst-til-ligning", "svar-med-enhed"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): WordProblemParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams().length === 0) return candidate;
    }
    throw new Error("linear-equation.word-problem.v1: exhausted generation attempts without a valid instance");
  },

  referenceCheck(params, answerKey) {
    const total = totalPrice(params);
    const lhs = params.template === "rental" ? `${params.ratePerUnit}*x+${params.setupFee}` : `${params.pricePerTicket}*x+${params.groupFee}`;
    return verifyEquationBySubstitution(`${lhs}=${total}`, "x", answerKey.expected);
  },

  validateParams,

  buildPromptDa(params) {
    const total = totalPrice(params);
    if (params.template === "rental") {
      return `Det koster ${params.setupFee} kroner at starte en leje af en ${params.itemDa}, og derefter ${params.ratePerUnit} kroner pr. ${params.unitDa}. I alt er der betalt ${total} kroner. Hvor mange ${params.unitDa === "time" ? "timer" : "dage"} er der lejet for? (Svar kun med tallet.)`;
    }
    return `En gruppe køber et antal billetter til samme pris på ${params.pricePerTicket} kroner pr. stk. og betaler desuden et samlet gebyr på ${params.groupFee} kroner. I alt betales ${total} kroner. Hvor mange billetter blev der købt? (Svar kun med tallet.)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.template === "rental" ? params.hours : params.ticketCount, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const total = totalPrice(params);
    if (params.template === "rental") {
      return (
        `Lad x være antal ${params.unitDa === "time" ? "timer" : "dage"}. Ligningen er ${params.ratePerUnit}x + ${params.setupFee} = ${total}. ` +
        `Vi trækker ${params.setupFee} fra på begge sider og dividerer med ${params.ratePerUnit}: x = ${params.hours}.`
      );
    }
    return (
      `Lad x være antal billetter. Ligningen er ${params.pricePerTicket}x + ${params.groupFee} = ${total}. ` +
      `Vi trækker ${params.groupFee} fra på begge sider og dividerer med ${params.pricePerTicket}: x = ${params.ticketCount}.`
    );
  },

  buildHintsDa(params) {
    if (params.template === "rental") return ["Lad x være det ukendte antal, og skriv prisen som en fast startpris plus en pris ganget med x."];
    return ["Lad x være det ukendte antal, og skriv totalprisen som prisen pr. stk. ganget med x, plus det faste gebyr."];
  },
};
