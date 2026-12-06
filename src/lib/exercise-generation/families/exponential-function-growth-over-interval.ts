import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.growth-over-interval.v1 — HF-MAT-C-11-12
 * ("Eksponentiel vækst over flere enheder"). The formula R=a^Δx-1 is
 * mathematically IDENTICAL to `interest-rate.convert-periods.v1`'s own
 * R=(1+r)^n-1 (since a=1+r), but that family's prompt is hardwired to a
 * "månedlig/årlig rente" framing and also tests the reverse direction;
 * this lesson generalizes the same forward-only idea to an arbitrary
 * x-unit interval with no money required. New family, same proven
 * method.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialGrowthOverIntervalParams = { percentSigned: number; deltaX: number };

function buildCandidate(rng: Rng): ExponentialGrowthOverIntervalParams {
  let percentSigned = randInt(rng, -30, 30);
  if (percentSigned === 0) percentSigned = 5;
  const deltaX = randInt(rng, 2, 12);
  return { percentSigned, deltaX };
}

function validateParams(params: ExponentialGrowthOverIntervalParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.percentSigned) || params.percentSigned === 0 || params.percentSigned <= -100) issues.push("percentSigned must be a non-zero integer greater than -100");
  if (!Number.isInteger(params.deltaX) || params.deltaX < 2) issues.push("deltaX must be an integer of at least 2");
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const exponentialFunctionGrowthOverIntervalFamily: ExerciseFamilyDefinition<ExponentialGrowthOverIntervalParams, DecimalField> = {
  familyId: "exponential-function.growth-over-interval.v1",
  generatorVersion: "exponential-function-growth-over-interval-v1",
  supportedLessonCodes: ["HF-MAT-C-11-12"],
  requiredConcepts: ["samlet-vaekstrate-R-lig-a-i-deltax-minus-1"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialGrowthOverIntervalParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.growth-over-interval.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expr = `((1+${params.percentSigned}/100)^{${params.deltaX}}-1)*100`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 0.01);
  },

  buildPromptDa(params) {
    const changeWord = params.percentSigned > 0 ? "vokser" : "falder";
    return `En størrelse ${changeWord} ${Math.abs(params.percentSigned)} % pr. x-enhed. Hvor mange procent er den samlede ændring over ${params.deltaX} x-enheder? (Rund til 2 decimaler.)`;
  },

  buildAnswerKey(params): DecimalField {
    const a = 1 + params.percentSigned / 100;
    const expected = roundTo2((Math.pow(a, params.deltaX) - 1) * 100);
    return { kind: "decimal", expected, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const a = 1 + params.percentSigned / 100;
    const totalFactor = Math.pow(a, params.deltaX);
    const R = roundTo2((totalFactor - 1) * 100);
    const naiveGuess = params.percentSigned * params.deltaX;
    return (
      `Fremskrivningsfaktoren pr. enhed er a = ${a.toFixed(2).replace(".", ",")}. Over ${params.deltaX} enheder er den samlede faktor a^${params.deltaX} ≈ ${totalFactor.toFixed(6).replace(".", ",")}. ` +
      `Træk 1 fra og gang med 100 for at få den samlede vækstrate: R = ${R.toFixed(2).replace(".", ",")} %. (En simpel multiplikation ${params.percentSigned}·${params.deltaX} = ${naiveGuess} % ville være forkert — det ignorerer, at hver enheds ændring selv vokser videre.)`
    );
  },

  buildHintsDa(params) {
    return [`Opløft fremskrivningsfaktoren a i ${params.deltaX} (antallet af x-enheder), og træk derefter 1 fra: R = a^${params.deltaX} − 1.`];
  },

  // The lesson's own central warning: multiplying the per-unit percent by
  // the number of units (linear scaling) instead of compounding via the
  // power formula. Only reported when that actually differs (always true
  // here for deltaX >= 2 unless percentSigned is 0, which is excluded).
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const naiveGuess = params.percentSigned * params.deltaX;
    const a = 1 + params.percentSigned / 100;
    const correct = roundTo2((Math.pow(a, params.deltaX) - 1) * 100);
    if (naiveGuess === correct) return undefined;
    if (Math.abs(num - naiveGuess) < 0.05) {
      return `Det ligner, du har ganget den periodiske procent med antallet af enheder (${params.percentSigned}·${params.deltaX}=${naiveGuess} %) i stedet for at bruge R=a^Δx-1. Det ignorerer, at hver enheds ændring selv forrentes/formindskes videre i de følgende enheder.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { percentSigned: 5, deltaX: 10 },
      { percentSigned: -10, deltaX: 3 },
    ];
  },
};
