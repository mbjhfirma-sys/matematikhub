import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { evaluateNumericExpression, type ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * formula-model.from-text.v1 — HF-MAT-C-06-06 ("Opstilling af formler fra
 * virkeligheden"). Three templates, each lifted directly from a real
 * worked example: "garden" and "tank" (both "start value minus rate times
 * time") from this lesson's own manuscript; "taxa" (start value PLUS rate
 * times time — the increasing case) from HF-MAT-C-10-01's own first
 * worked example ("taxapris: f(x)=12x+40"). HF-MAT-C-10-01's OWN second
 * worked example is itself a tank-draining scenario, i.e. already exactly
 * the existing "tank" shape — so extending this one family's
 * `supportedLessonCodes` (appended at the end; `computeFamilyContentHash`
 * only hashes `supportedLessonCodes[0]`'s own lesson context, so this
 * stays additive) covers that lesson's whole expected ability without a
 * second, near-duplicate family. The student CONSTRUCTS the formula
 * itself (`ExpressionField`), not a numeric answer — this is the lesson's
 * actual skill (modelling), distinct from substituting into an
 * already-given formula (`formula-basics.*`) or rearranging one
 * (`formula-rearrange.*`).
 */

export type FormulaModelParams =
  | { template: "garden"; startArea: number; rate: number }
  | { template: "tank"; startVolume: number; rate: number }
  | { template: "taxa"; startPrice: number; perKm: number };

function buildCandidate(rng: Rng): FormulaModelParams {
  const roll = rng();
  if (roll < 1 / 3) return { template: "garden", startArea: randInt(rng, 8, 20) * 10, rate: randInt(rng, 2, 9) };
  if (roll < 2 / 3) return { template: "tank", startVolume: randInt(rng, 8, 20) * 10, rate: randInt(rng, 2, 9) };
  return { template: "taxa", startPrice: randInt(rng, 3, 9) * 10, perKm: randInt(rng, 5, 20) };
}

export const formulaModelFromTextFamily: ExerciseFamilyDefinition<FormulaModelParams, ExpressionField> = {
  familyId: "formula-model.from-text.v1",
  generatorVersion: "formula-model-v1",
  supportedLessonCodes: ["HF-MAT-C-06-06", "HF-MAT-C-10-01"],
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
    const start = params.template === "garden" ? params.startArea : params.template === "tank" ? params.startVolume : params.startPrice;
    const rate = params.template === "taxa" ? params.perKm : params.rate;
    const oneStepLater = params.template === "taxa" ? start + rate : start - rate;
    const atZero = evaluateNumericExpression(answerKey.expected.replace(/x/g, "(0)"));
    if (atZero === null) return { ok: false, detail: "could not independently evaluate the claimed formula at x=0" };
    const zeroCheck = verifyByRecomputation(start, atZero, 1e-9, "formula-model at x=0 (should equal the start value)");
    if (!zeroCheck.ok) return zeroCheck;
    const atOne = evaluateNumericExpression(answerKey.expected.replace(/x/g, "(1)"));
    if (atOne === null) return { ok: false, detail: "could not independently evaluate the claimed formula at x=1" };
    return verifyByRecomputation(oneStepLater, atOne, 1e-9, "formula-model at x=1 (should equal start plus/minus one rate step)");
  },

  buildPromptDa(params) {
    if (params.template === "garden") {
      return `En have er på ${params.startArea} kvadratmeter. Der luges ${params.rate} kvadratmeter ukrudt pr. time. Skriv en formel for det resterende areal A, der mangler at blive luget, som funktion af antal timer x (brug bogstavet x for timer).`;
    }
    if (params.template === "tank") {
      return `En tank indeholder ${params.startVolume} liter. Vandet løber ud med ${params.rate} liter pr. minut. Skriv en formel for den resterende mængde V, som funktion af antal minutter x (brug bogstavet x for minutter).`;
    }
    return `En taxatur har en startpris på ${params.startPrice} kr. og en kilometerpris på ${params.perKm} kr. Skriv en formel for turprisen f, som funktion af antal km x (brug bogstavet x for km).`;
  },

  buildAnswerKey(params): ExpressionField {
    if (params.template === "taxa") return { kind: "expression", expected: `${params.startPrice}+${params.perKm}*x` };
    const start = params.template === "garden" ? params.startArea : params.startVolume;
    return { kind: "expression", expected: `${start}-${params.rate}*x` };
  },

  buildExplanationDa(params) {
    if (params.template === "taxa") {
      return (
        `Startværdien (prisen ved 0 km) er ${params.startPrice}. For hver km x stiger prisen med ${params.perKm}. Efter x km er der lagt ${params.perKm}·x til startprisen, ` +
        `så formlen er ${params.startPrice} + ${params.perKm}x.`
      );
    }
    const start = params.template === "garden" ? params.startArea : params.startVolume;
    const subjectDa = params.template === "garden" ? "areal, der mangler at blive luget," : "mængde vand";
    return (
      `Startværdien er ${start}. For hver enhed x mindskes ${subjectDa} med ${params.rate}. Efter x enheder er der trukket ${params.rate}·x fra startværdien, ` +
      `så formlen er ${start} − ${params.rate}x.`
    );
  },

  buildHintsDa() {
    return ["Find startværdien (ved x=0), og beskriv hvor meget størrelsen ændrer sig for hver enkelt enhed — læg det til eller træk det fra startværdien, ganget med antal enheder."];
  },
};
