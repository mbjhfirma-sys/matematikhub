import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { evaluateNumericExpression, type ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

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

  // Evaluates the claimed formula at x=0 and x=1 (naive token substitution
  // is safe here — `x` only ever appears as the free variable in this
  // family's own generated string, never student input) and checks it
  // reproduces the start value and the one-step-later value independently
  // derived from params — catches e.g. a generator swapping in the wrong
  // start/rate field for the chosen template.
  referenceCheck(params, answerKey) {
    const start = params.template === "garden" ? params.startArea : params.startVolume;
    const atZero = evaluateNumericExpression(answerKey.expected.replace(/x/g, "(0)"));
    if (atZero === null) return { ok: false, detail: "could not independently evaluate the claimed formula at x=0" };
    const zeroCheck = verifyByRecomputation(start, atZero, 1e-9, "formula-model at x=0 (should equal the start value)");
    if (!zeroCheck.ok) return zeroCheck;
    const atOne = evaluateNumericExpression(answerKey.expected.replace(/x/g, "(1)"));
    if (atOne === null) return { ok: false, detail: "could not independently evaluate the claimed formula at x=1" };
    return verifyByRecomputation(start - params.rate, atOne, 1e-9, "formula-model at x=1 (should equal start minus one rate step)");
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
