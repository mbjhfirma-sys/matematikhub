import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * formula-model.from-text.v1 — HF-MAT-C-06-06 ("Opstilling af formler fra
 * virkeligheden"). Two templates lifted from the manuscript's own two
 * worked examples (a garden being weeded, a tank draining) — both a
 * "start value minus rate times time" shape. The student CONSTRUCTS the
 * formula itself (`ExpressionField`), not a numeric answer — this is the
 * lesson's actual skill (modelling), distinct from substituting into an
 * already-given formula (`formula-basics.*`) or rearranging one
 * (`formula-rearrange.*`).
 */

export type FormulaModelParams =
  | { template: "garden"; startArea: number; rate: number }
  | { template: "tank"; startVolume: number; rate: number };

function buildCandidate(rng: Rng): FormulaModelParams {
  if (rng() < 0.5) return { template: "garden", startArea: randInt(rng, 8, 20) * 10, rate: randInt(rng, 2, 9) };
  return { template: "tank", startVolume: randInt(rng, 8, 20) * 10, rate: randInt(rng, 2, 9) };
}

export const formulaModelFromTextFamily: ExerciseFamilyDefinition<FormulaModelParams, ExpressionField> = {
  familyId: "formula-model.from-text.v1",
  generatorVersion: "formula-model-v1",
  supportedLessonCodes: ["HF-MAT-C-06-06"],
  requiredConcepts: ["find-startvaerdi", "beskriv-aendring-pr-enhed", "giv-bogstaver-tydelig-betydning"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FormulaModelParams {
    return buildCandidate(rng);
  },

  validateParams() {
    return [];
  },

  buildPromptDa(params) {
    if (params.template === "garden") {
      return `En have er på ${params.startArea} kvadratmeter. Der luges ${params.rate} kvadratmeter ukrudt pr. time. Skriv en formel for det resterende areal A, der mangler at blive luget, som funktion af antal timer x (brug bogstavet x for timer).`;
    }
    return `En tank indeholder ${params.startVolume} liter. Vandet løber ud med ${params.rate} liter pr. minut. Skriv en formel for den resterende mængde V, som funktion af antal minutter x (brug bogstavet x for minutter).`;
  },

  buildAnswerKey(params): ExpressionField {
    const start = params.template === "garden" ? params.startArea : params.startVolume;
    return { kind: "expression", expected: `${start}-${params.rate}*x` };
  },

  buildExplanationDa(params) {
    const start = params.template === "garden" ? params.startArea : params.startVolume;
    const subjectDa = params.template === "garden" ? "areal, der mangler at blive luget," : "mængde vand";
    return (
      `Startværdien er ${start}. For hver enhed x mindskes ${subjectDa} med ${params.rate}. Efter x enheder er der trukket ${params.rate}·x fra startværdien, ` +
      `så formlen er ${start} − ${params.rate}x.`
    );
  },

  buildHintsDa() {
    return ["Find startværdien, og beskriv hvor meget størrelsen ændrer sig for hver enkelt enhed — træk det fra startværdien ganget med antal enheder."];
  },
};
