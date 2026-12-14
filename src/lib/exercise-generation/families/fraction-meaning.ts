import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { RationalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatMixedNumber } from "@/lib/math/fraction";

/**
 * fraction-meaning.visualize.v1 — HF-MAT-C-02-01 ("Hvad er en brøk?"). A
 * figure (one or two equal whole shapes, matching the manuscript's own
 * pizza-slice examples) is divided into `denominator` equal parts, with
 * `shadedParts` of them marked; the student reads the fraction off the
 * picture. Deliberately NOT asking for a reduced answer — this lesson's
 * own `excludedConcepts` names simplification as the NEXT lesson's
 * territory, so the answer key grades by VALUE (any correct equivalent
 * fraction), not exact lowest terms — `RationalField`, reused unchanged
 * from the existing curriculum-pipeline grader.
 *
 * `shadedParts` is allowed up to `2*denominator - 1` so the figure is
 * sometimes a second, partially-shaded shape (the manuscript's own
 * 10/8-as-two-pizzas example) without ever needing a third.
 */

export type FractionMeaningParams = { denominator: number; shadedParts: number };

function buildCandidate(rng: Rng): FractionMeaningParams {
  const denominator = randInt(rng, 2, 10);
  const shadedParts = randInt(rng, 1, 2 * denominator - 1);
  return { denominator, shadedParts };
}

function validateParams(params: FractionMeaningParams): string[] {
  const issues: string[] = [];
  if (params.denominator < 2) issues.push("denominator must be at least 2");
  if (params.shadedParts < 1) issues.push("shadedParts must be at least 1");
  if (params.shadedParts > 2 * params.denominator - 1) issues.push("shadedParts would require a third whole shape");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const fractionMeaningVisualizeFamily: ExerciseFamilyDefinition<FractionMeaningParams, RationalField> = {
  familyId: "fraction-meaning.visualize.v1",
  generatorVersion: "fraction-meaning-v1",
  supportedLessonCodes: ["HF-MAT-C-02-01"],
  requiredConcepts: ["broek-som-del-af-helhed", "taeller-og-naevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FractionMeaningParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-meaning.visualize.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of shadedParts/denominator — the figure IS the generator's own params rendered visually, there is no derived value to independently re-check",

  buildPromptDa() {
    return "Figuren nedenfor er delt i lige store dele, og nogle af dem er markeret. Hvilken brøk svarer til den markerede del? Skriv brøken som tæller/nævner.";
  },

  buildAnswerKey(params): RationalField {
    return { kind: "rational", numerator: params.shadedParts, denominator: params.denominator };
  },

  // UNIFIED LEARNING EXPERIENCE directive §10: the denominator is the
  // number of equal parts in ONE whole figure, never the combined part
  // count across several whole figures — the old text said "delt i N
  // dele i alt" (divided into N parts IN TOTAL) even for a two-whole
  // instance, where FractionBarDiagram actually renders 2*denominator
  // visual slices in total. False for exactly the manuscript's own
  // 10/8-as-two-pizzas example, and actively misleading if followed.
  buildExplanationDa(params) {
    const { denominator, shadedParts } = params;
    const wholes = Math.max(1, Math.ceil(shadedParts / denominator));
    const perWhole =
      wholes > 1
        ? `Hver hel figur er delt i ${denominator} lige store dele — nævneren tæller delene i ÉN hel figur, ikke alle delene lagt sammen.`
        : `Figuren er delt i ${denominator} lige store dele.`;
    const base = `${perWhole} I alt er ${shadedParts} dele markeret, så brøken er ${shadedParts}/${denominator}.`;
    if (shadedParts > denominator) {
      return `${base} Det er mere end en hel figur — ${shadedParts}/${denominator} svarer til ${formatMixedNumber({ n: shadedParts, d: denominator })}.`;
    }
    return base;
  },

  buildHintsDa() {
    return [
      "Tæl hvor mange lige store dele ÉN hel figur er delt i — det er nævneren, også selvom der er flere figurer. Tæl dernæst hvor mange markerede dele der er i alt, på tværs af alle figurerne — det er tælleren.",
    ];
  },
};
