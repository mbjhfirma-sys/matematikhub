import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-equation.verify-solution.v1 — HF-MAT-C-05-10 ("Kontrol af
 * ligningens løsning"). Deliberately NOT another "solve for x" family —
 * the manuscript's own point is substituting a CANDIDATE value into the
 * LEFT side and computing it, independent of whether that candidate
 * happens to be the real solution. The family hands the student a
 * candidate x (correct about half the time, wrong the other half) and
 * asks for the left side's resulting value — the actual verification
 * skill, not a disguised repeat of solving.
 */

export type VerifySolutionParams = { a: number; b: number; c: number; candidateX: number };

function buildCandidate(rng: Rng): VerifySolutionParams {
  const a = pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const b = randInt(rng, -10, 10);
  const trueX = randInt(rng, -8, 8);
  const c = a * trueX + b;
  // About half the time hand back the TRUE solution as the candidate to
  // verify; the other half, a nearby wrong one — both are genuine,
  // common classroom scenarios (the manuscript itself walks through one
  // of each), not weighted toward either being more "expected."
  const candidateX = rng() < 0.5 ? trueX : trueX + pick(rng, [-3, -2, -1, 1, 2, 3]);
  return { a, b, c, candidateX };
}

function validateParams(params: VerifySolutionParams): string[] {
  return params.a === 0 ? ["a must not be 0"] : [];
}

function leftSideValue(params: VerifySolutionParams): number {
  return params.a * params.candidateX + params.b;
}

function formatSignedTerm(n: number): string {
  return n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const linearEquationVerifySolutionFamily: ExerciseFamilyDefinition<VerifySolutionParams, DecimalField> = {
  familyId: "linear-equation.verify-solution.v1",
  generatorVersion: "linear-equation-verify-v1",
  supportedLessonCodes: ["HF-MAT-C-05-10"],
  requiredConcepts: ["indsaet-kandidatvaerdi", "udregn-begge-sider-separat", "sammenlign-med-oprindelig-ligning"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): VerifySolutionParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.verify-solution.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.a}*(${params.candidateX})+(${params.b})`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `Ligningen er ${params.a}x ${formatSignedTerm(params.b)} = ${params.c}. Sæt x = ${params.candidateX} ind i venstre side. Hvad bliver værdien?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: leftSideValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const left = leftSideValue(params);
    const matches = left === params.c;
    return (
      `Venstre side er ${params.a}x ${formatSignedTerm(params.b)}. Med x = ${params.candidateX} får vi ${params.a}·${params.candidateX} ${formatSignedTerm(params.b)} = ${left}. ` +
      (matches
        ? `Det er netop lig med højresiden (${params.c}), så x = ${params.candidateX} ER en løsning.`
        : `Højresiden er ${params.c}, og ${left} ≠ ${params.c}, så x = ${params.candidateX} er IKKE en løsning.`)
    );
  },

  buildHintsDa() {
    return ["Erstat x med den opgivne værdi i venstresidens udtryk, og regn det ud for sig — sammenlign bagefter med højresiden."];
  },
};
