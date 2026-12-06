import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * logarithm.power-rule.v1 — HF-MAT-C-12-03 ("Logaritmereglen for
 * potenser"). log(a^x)=x·log(a), for a general positive grundtal a (not
 * just 10) — genuinely distinct from `logarithm.evaluate.v1`'s own
 * grundtal-10-only computation, so a dedicated family, not a third
 * template bolted onto that one. referenceCheck recomputes log(a^x) via
 * the DIRECT route (Math.log10(Math.pow(a,x))), a genuinely different
 * code path than buildAnswerKey's own rule-based x*Math.log10(a) — the
 * same "regn to veje, se de stemmer" check the manuscript itself
 * demonstrates.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type LogarithmPowerRuleParams = { a: number; x: number };

function buildCandidate(rng: Rng): LogarithmPowerRuleParams {
  const a = randInt(rng, 2, 9);
  let x = randInt(rng, -3, 4);
  if (x === 0) x = 2; // log(a^0)=0 is trivially true but not worth generating on purpose
  return { a, x };
}

function validateParams(params: LogarithmPowerRuleParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.a) || params.a <= 0 || params.a === 1) issues.push("a must be a positive integer, not 1");
  if (!Number.isInteger(params.x) || params.x === 0) issues.push("x must be a non-zero integer");
  return issues;
}

function roundTo3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export const logarithmPowerRuleFamily: ExerciseFamilyDefinition<LogarithmPowerRuleParams, DecimalField> = {
  familyId: "logarithm.power-rule.v1",
  generatorVersion: "logarithm-power-rule-v1",
  supportedLessonCodes: ["HF-MAT-C-12-03"],
  requiredConcepts: ["log-a-i-x-lig-x-gange-log-a"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): LogarithmPowerRuleParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("logarithm.power-rule.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Independently recomputes log(a^x) via the DIRECT route (compute the
  // power first, then take the logarithm) — a genuinely different
  // derivation than buildAnswerKey's own rule-based x*log(a), the same
  // "beregn på to måder" check the manuscript itself demonstrates.
  referenceCheck(params, answerKey) {
    const direct = roundTo3(Math.log10(Math.pow(params.a, params.x)));
    return verifyByRecomputation(answerKey.expected, direct, 0.001, "logarithm.power-rule.v1 (direct power-then-log route)");
  },

  buildPromptDa(params) {
    return `Beregn log(${params.a}^${params.x}) ved at bruge logaritmereglen for potenser (log(a^x) = x·log(a)). Angiv svaret med 3 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: roundTo3(params.x * Math.log10(params.a)), decimalPlaces: 3, absoluteTolerance: 0.001 };
  },

  buildExplanationDa(params) {
    const direct = roundTo3(Math.log10(Math.pow(params.a, params.x)));
    const logA = roundTo3(Math.log10(params.a));
    const result = roundTo3(params.x * Math.log10(params.a));
    // .toFixed(6), not a raw .toString() — a negative x makes a^x a
    // fraction (e.g. 6^-1 = 0.16666666666666666), the same unrounded-
    // float leak this session already fixed in chapter 11's own families.
    const powerDisplay = Math.pow(params.a, params.x).toFixed(6).replace(".", ",");
    return (
      `Direkte: ${params.a}^${params.x} = ${powerDisplay}, så log(${powerDisplay}) ≈ ${direct.toFixed(3).replace(".", ",")}. ` +
      `Via reglen: log(${params.a}) ≈ ${logA.toFixed(3).replace(".", ",")}, så ${params.x}·log(${params.a}) ≈ ${params.x}·${logA.toFixed(3).replace(".", ",")} ≈ ${result.toFixed(3).replace(".", ",")}. Begge veje giver samme resultat.`
    );
  },

  buildHintsDa(params) {
    return [`Flyt eksponenten ${params.x} ned foran logaritmen som en almindelig faktor: log(${params.a}^${params.x}) = ${params.x}·log(${params.a}).`];
  },

  // A plausible specific slip for negative x: dropping the negative
  // sign (answering |x|·log(a), the positive version, instead of the
  // genuinely negative x·log(a)).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.x >= 0) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const correct = roundTo3(params.x * Math.log10(params.a));
    const droppedSign = roundTo3(Math.abs(params.x) * Math.log10(params.a));
    if (droppedSign === correct) return undefined;
    if (Math.abs(num - droppedSign) < 0.001) {
      return `Det ligner, du har mistet det negative fortegn på eksponenten. Eksponenten ${params.x} er negativ, så resultatet x·log(a) skal også være negativt: log(${params.a}^${params.x}) = ${params.x}·log(${params.a}), ikke ${Math.abs(params.x)}·log(${params.a}).`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 10, x: 3 },
      { a: 5, x: -2 },
    ];
  },
};
