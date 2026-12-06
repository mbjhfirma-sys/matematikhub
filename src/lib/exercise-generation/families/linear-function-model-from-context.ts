import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.model-from-context.v1 — HF-MAT-C-10-17 ("Opstilling af
 * lineære modeller"). Distinct from `formula-model.from-text.v1`
 * (extended to cover this chapter's own HF-MAT-C-10-01 instead, which
 * only ever asks for the formula itself): this lesson's own distinguishing
 * ability is using an already-identified model in BOTH directions —
 * "beregn en værdi" (forward: given x, find f(x)) and "løs for x" (the
 * manuscript's own explicit "hvor langt kan man køre for et givet beløb"
 * — inverse: given f(x), find x) — so every instance is one or the
 * other, never just stating the formula.
 *
 * HF-MAT-C-13-01 ("Hvad er en matematisk model?") appended to
 * `supportedLessonCodes` — that lesson's own cykeludlejning example
 * (startgebyr + pris pr. enhed, evaluate forward at a given x) is the
 * exact same gradable shape as this family's own taxatur story, the
 * same "a different manuscript STORY, same ability" sharing
 * `exponential-function.model-from-context.v1` already established
 * across ITS OWN 4 lesson codes. Appended LAST so `computeFamilyContent
 * Hash`'s own `supportedLessonCodes[0]`-based hashing stays additive.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ModelFromContextParams = { template: "forward" | "inverse"; startFee: number; rate: number; x: number; value: number };

function buildCandidate(rng: Rng): ModelFromContextParams {
  const startFee = randInt(rng, 20, 80);
  const rate = randInt(rng, 5, 20);
  const x = randInt(rng, 2, 20);
  const value = startFee + rate * x;
  const template = rng() < 0.5 ? "forward" : "inverse";
  return { template, startFee, rate, x, value };
}

function validateParams(params: ModelFromContextParams): string[] {
  const issues: string[] = [];
  if (params.rate <= 0) issues.push("rate must be positive — a realistic per-km price");
  if (params.x <= 0) issues.push("x must be positive");
  if (params.value !== params.startFee + params.rate * params.x) issues.push("value must equal startFee+rate*x exactly");
  if (params.value > 1000) issues.push("value kept to a readable size");
  return issues;
}

export const linearFunctionModelFromContextFamily: ExerciseFamilyDefinition<ModelFromContextParams, DecimalField> = {
  familyId: "linear-function.model-from-context.v1",
  generatorVersion: "linear-function-model-from-context-v1",
  supportedLessonCodes: ["HF-MAT-C-10-17", "HF-MAT-C-13-01"],
  requiredConcepts: ["opstil-model-fra-kontekst", "brug-model-begge-retninger"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ModelFromContextParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.model-from-context.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.template === "forward") {
      return verifyNumericExpressionValue(`${params.startFee}+${params.rate}*${params.x}`, answerKey.expected, 1e-9);
    }
    return verifyNumericExpressionValue(`(${params.value}-${params.startFee})/${params.rate}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    if (params.template === "forward") {
      return `En taxatur koster ${params.startFee} kr. i startgebyr plus ${params.rate} kr. pr. km. Hvad koster en tur på ${params.x} km?`;
    }
    return `En taxatur koster ${params.startFee} kr. i startgebyr plus ${params.rate} kr. pr. km. Du har ${params.value} kr. til rådighed. Hvor mange km kan du højst køre?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.template === "forward" ? params.value : params.x, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.template === "forward") {
      return `Modellen er f(x) = ${params.rate}x + ${params.startFee} (x = antal km). f(${params.x}) = ${params.rate}·${params.x} + ${params.startFee} = ${params.value} kr.`;
    }
    return (
      `Modellen er f(x) = ${params.rate}x + ${params.startFee}. Sæt f(x) lig med det kendte beløb og løs for x: ` +
      `${params.rate}x + ${params.startFee} = ${params.value} ⟹ ${params.rate}x = ${params.value - params.startFee} ⟹ x = ${params.x} km.`
    );
  },

  buildHintsDa(params) {
    if (params.template === "forward") return [`Opstil modellen f(x) = ${params.rate}x + ${params.startFee}, og indsæt x = ${params.x}.`];
    return [`Sæt modellen f(x) = ${params.rate}x + ${params.startFee} lig med ${params.value}, og isolér x.`];
  },

  // "forward": forgetting the start fee (answering rate·x alone).
  // "inverse": restating the budget itself instead of solving for x.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (params.template === "forward") {
      const forgotStartFee = params.rate * params.x;
      if (forgotStartFee === params.value) return undefined;
      if (num === forgotStartFee) {
        return `Det ligner, du har glemt startgebyret på ${params.startFee} kr. — prisen er startgebyr PLUS kilometerpris gange antal km, ikke kun kilometerprisen.`;
      }
      return undefined;
    }
    if (params.value === params.x) return undefined;
    if (num === params.value) {
      return `Det ligner, du har svaret med beløbet (${params.value} kr.) selv, i stedet for at løse ${params.rate}x + ${params.startFee} = ${params.value} for x. Hvor mange km er det, du har penge til?`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "forward", startFee: 45, rate: 10, x: 8, value: 125 },
      { template: "inverse", startFee: 45, rate: 10, x: 11, value: 155 },
    ];
  },
};
