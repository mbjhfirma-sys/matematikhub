import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * fraction-meaning.whole-from-part.v1 — HF-MAT-C-02-01 ("Hvad er en
 * brøk?"), UNIFIED LEARNING EXPERIENCE directive §10's Stage 3 curated
 * sequence, objective "determine whole quantities from fractional
 * parts": given that `numerator`/`denominator` of a whole quantity equals
 * a stated part value, find the whole. Deliberately framed abstractly
 * ("en hel mængde"), not tied to a concrete real-world object — that
 * concrete framing is fraction-meaning.applied-problem.v1's own job,
 * asking for the opposite direction (part from whole) instead, so the
 * two objectives stay genuinely distinct rather than near-duplicates.
 *
 * `unitValue` (what ONE of the denominator's equal parts is worth) is an
 * internal generation device, never shown directly — the student only
 * ever sees the fraction and the part's value, exactly as a real
 * part-whole word problem would present it. Stays within this lesson's
 * own excludedConcepts boundary (no fraction +/-/×/÷) — the only
 * operation involved is whole-number multiplication/division by a known
 * integer, the same "aflæse/opstille en brøk fra en delt helhed" method
 * the lesson's own calculationMethodsTaught already names.
 */

export type WholeFromPartParams = { numerator: number; denominator: number; unitValue: number };

function buildCandidate(rng: Rng): WholeFromPartParams {
  const denominator = randInt(rng, 2, 10);
  const numerator = randInt(rng, 1, denominator - 1);
  const unitValue = randInt(rng, 2, 12);
  return { numerator, denominator, unitValue };
}

function validateParams(params: WholeFromPartParams): string[] {
  const issues: string[] = [];
  if (params.denominator < 2) issues.push("denominator must be at least 2");
  if (params.numerator < 1) issues.push("numerator must be at least 1");
  if (params.numerator >= params.denominator) issues.push("numerator must be less than denominator (a proper fraction)");
  if (params.unitValue < 1) issues.push("unitValue must be at least 1");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

function partValueOf(params: WholeFromPartParams): number {
  return params.numerator * params.unitValue;
}

export const fractionMeaningWholeFromPartFamily: ExerciseFamilyDefinition<WholeFromPartParams, DecimalField> = {
  familyId: "fraction-meaning.whole-from-part.v1",
  generatorVersion: "fraction-meaning-whole-from-part-v1",
  supportedLessonCodes: ["HF-MAT-C-02-01"],
  requiredConcepts: ["broek-som-del-af-helhed", "taeller-og-naevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): WholeFromPartParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-meaning.whole-from-part.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  buildPromptDa(params): string {
    return `${params.numerator}/${params.denominator} af en hel mængde er ${partValueOf(params)}. Hvor stor er hele mængden?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.denominator * params.unitValue, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  referenceCheck(params, answerKey) {
    // Independent of the direct denominator × unitValue multiplication
    // buildAnswerKey used: divide the shown part value by the numerator
    // to recover one part's worth, then multiply by the denominator.
    const partValue = partValueOf(params);
    const recomputedWhole = (partValue / params.numerator) * params.denominator;
    return verifyByRecomputation(answerKey.expected, recomputedWhole, 0, `whole from part ${partValue} = ${params.numerator}/${params.denominator}`);
  },

  buildExplanationDa(params): string {
    const partValue = partValueOf(params);
    const whole = params.denominator * params.unitValue;
    return `Da ${params.numerator}/${params.denominator} af det hele er ${partValue}, er ÉN del (1/${params.denominator}) værd ${partValue} ÷ ${params.numerator} = ${params.unitValue}. Hele mængden (${params.denominator}/${params.denominator}) er derfor ${params.denominator} · ${params.unitValue} = ${whole}.`;
  },

  buildHintsDa(): string[] {
    return ["Find først, hvor meget ÉN del er værd, ved at dividere den opgivne mængde med tælleren. Gang derefter med nævneren for at få hele mængden."];
  },
};
