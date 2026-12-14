import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * fraction-meaning.applied-problem.v1 — HF-MAT-C-02-01 ("Hvad er en
 * brøk?"), UNIFIED LEARNING EXPERIENCE directive §10's Stage 3 curated
 * sequence, objective "the applied-problem framing": a concrete,
 * real-world scenario wraps the same part-whole relationship as
 * fraction-meaning.whole-from-part.v1, but asks the OPPOSITE direction
 * (the part, given the whole) — so the two objectives stay genuinely
 * distinct rather than near-duplicates of each other. Stays within this
 * lesson's own excludedConcepts boundary (no fraction +/-/×/÷): the only
 * arithmetic is whole-number multiplication by a known integer.
 *
 * `scenario` picks one of three everyday contexts for real variety
 * (directive §3: "varied task types"), each a one-line Danish word
 * problem naming the whole quantity and the fraction taken of it.
 */

export type Scenario = "class" | "recipe" | "allowance";
export type AppliedProblemParams = { numerator: number; denominator: number; unitValue: number; scenario: Scenario };

const SCENARIOS: readonly Scenario[] = ["class", "recipe", "allowance"];

function buildCandidate(rng: Rng): AppliedProblemParams {
  const denominator = randInt(rng, 2, 10);
  const numerator = randInt(rng, 1, denominator - 1);
  const unitValue = randInt(rng, 2, 12);
  const scenario = pick(rng, SCENARIOS);
  return { numerator, denominator, unitValue, scenario };
}

function validateParams(params: AppliedProblemParams): string[] {
  const issues: string[] = [];
  if (params.denominator < 2) issues.push("denominator must be at least 2");
  if (params.numerator < 1) issues.push("numerator must be at least 1");
  if (params.numerator >= params.denominator) issues.push("numerator must be less than denominator (a proper fraction)");
  if (params.unitValue < 1) issues.push("unitValue must be at least 1");
  if (!SCENARIOS.includes(params.scenario)) issues.push("scenario must be one of class/recipe/allowance");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

function wholeValueOf(params: AppliedProblemParams): number {
  return params.denominator * params.unitValue;
}

function partValueOf(params: AppliedProblemParams): number {
  return params.numerator * params.unitValue;
}

function promptFor(params: AppliedProblemParams): string {
  const whole = wholeValueOf(params);
  const { numerator, denominator } = params;
  if (params.scenario === "class") {
    return `Der er ${whole} elever i en klasse. ${numerator}/${denominator} af dem har en cykel. Hvor mange elever har en cykel?`;
  }
  if (params.scenario === "recipe") {
    return `En opskrift bruger ${whole} gram mel i alt. ${numerator}/${denominator} af melet er hvedemel. Hvor mange gram er hvedemel?`;
  }
  return `Marie har ${whole} kroner i lommepenge. Hun bruger ${numerator}/${denominator} af pengene på slik. Hvor mange kroner bruger hun på slik?`;
}

function explanationFor(params: AppliedProblemParams): string {
  const whole = wholeValueOf(params);
  const part = partValueOf(params);
  const noun = params.numerator === 1 ? "del" : "dele";
  return `ÉN del af de ${params.denominator} svarer til ${whole} ÷ ${params.denominator} = ${params.unitValue}. ${params.numerator} ${noun} er derfor ${params.numerator} · ${params.unitValue} = ${part}.`;
}

export const fractionMeaningAppliedProblemFamily: ExerciseFamilyDefinition<AppliedProblemParams, DecimalField> = {
  familyId: "fraction-meaning.applied-problem.v1",
  generatorVersion: "fraction-meaning-applied-problem-v1",
  supportedLessonCodes: ["HF-MAT-C-02-01"],
  requiredConcepts: ["broek-som-del-af-helhed", "taeller-og-naevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): AppliedProblemParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-meaning.applied-problem.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  buildPromptDa: promptFor,

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: partValueOf(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  referenceCheck(params, answerKey) {
    // Independent of the direct numerator × unitValue multiplication
    // buildAnswerKey used: divide the shown whole by the denominator to
    // recover one part's worth, then multiply by the numerator.
    const whole = wholeValueOf(params);
    const recomputedPart = (whole / params.denominator) * params.numerator;
    return verifyByRecomputation(answerKey.expected, recomputedPart, 0, `part of whole ${whole} = ${params.numerator}/${params.denominator}`);
  },

  buildExplanationDa: explanationFor,

  buildHintsDa(): string[] {
    return ["Find først, hvor meget ÉN del er værd, ved at dividere det samlede antal med nævneren. Gang derefter med tælleren."];
  },
};
