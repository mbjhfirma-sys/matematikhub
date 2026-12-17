import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * fraction-meaning.complement.v1 — HF-MAT-C-02-01 ("Hvad er en brøk?"),
 * UNIFIED LEARNING EXPERIENCE directive §10's Stage 3 curated sequence,
 * objective "determine the complementary fraction": given how many of a
 * whole's equal parts ARE marked, the student finds how many are NOT —
 * the part-whole relationship numerator + complement = denominator, asked
 * from the other direction than identify-part.v1.
 *
 * Always a proper fraction (numerator < denominator), same denominator
 * range as identify-part.v1 (2–12) — the complement of an improper
 * fraction relative to "one whole" is a different, more advanced idea
 * this lesson's own excludedConcepts doesn't cover yet.
 */

export type ComplementParams = { numerator: number; denominator: number };

function buildCandidate(rng: Rng): ComplementParams {
  const denominator = randInt(rng, 2, 12);
  const numerator = randInt(rng, 1, denominator - 1);
  return { numerator, denominator };
}

function validateParams(params: ComplementParams): string[] {
  const issues: string[] = [];
  if (params.denominator < 2) issues.push("denominator must be at least 2");
  if (params.numerator < 1) issues.push("numerator must be at least 1");
  if (params.numerator >= params.denominator) issues.push("numerator must be less than denominator (a proper fraction)");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const fractionMeaningComplementFamily: ExerciseFamilyDefinition<ComplementParams, DecimalField> = {
  familyId: "fraction-meaning.complement.v1",
  generatorVersion: "fraction-meaning-complement-v1",
  supportedLessonCodes: ["HF-MAT-C-02-01"],
  requiredConcepts: ["broek-som-del-af-helhed", "taeller-og-naevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ComplementParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-meaning.complement.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  buildPromptDa(params): string {
    return `${params.numerator} ud af ${params.denominator} lige store dele af en figur er markeret. Hvor mange af de ${params.denominator} dele er IKKE markeret?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.denominator - params.numerator, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  referenceCheck(params, answerKey) {
    // Independent of the subtraction buildAnswerKey used: an addition
    // round-trip — the claimed complement plus the numerator must
    // reconstruct the denominator.
    return verifyByRecomputation(params.denominator, answerKey.expected + params.numerator, 0, `complement of ${params.numerator}/${params.denominator}`);
  },

  buildExplanationDa(params): string {
    const complement = params.denominator - params.numerator;
    const noun = complement === 1 ? "del" : "dele";
    return `Der er ${params.denominator} dele i alt, og ${params.numerator} af dem er markeret. Der er ${complement} ${noun} tilbage, som IKKE er markeret: ${params.denominator} − ${params.numerator} = ${complement}.`;
  },

  buildHintsDa(): string[] {
    return ["Tæl det samlede antal dele (nævneren), og træk de markerede dele (tælleren) fra."];
  },
};
