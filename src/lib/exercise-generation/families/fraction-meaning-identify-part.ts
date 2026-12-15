import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * fraction-meaning.identify-part.v1 — HF-MAT-C-02-01 ("Hvad er en brøk?"),
 * UNIFIED LEARNING EXPERIENCE directive §10's Stage 3 curated sequence,
 * objectives "identify numerator" and "identify denominator". One small
 * family covers both: each draw randomly asks for either the tæller or
 * the nævner of a shown proper fraction, so reusing it across two
 * sequence slots gives genuine variety (directive §9: "do not interpret
 * two generated exercises as requiring two new TypeScript families").
 *
 * Always a proper fraction (numerator < denominator) — the improper-
 * fraction/multiple-wholes territory already belongs to
 * fraction-meaning.visualize.v1, reused elsewhere in this same sequence;
 * this family's own job is purely the tæller/nævner vocabulary, with no
 * figure to interpret, as a deliberately different task modality (written
 * reasoning about a stated fraction) from the visual slots around it.
 */

export type IdentifyPartParams = { numerator: number; denominator: number; askFor: "numerator" | "denominator" };

function buildCandidate(rng: Rng, variant?: string): IdentifyPartParams {
  const denominator = randInt(rng, 2, 12);
  const numerator = randInt(rng, 1, denominator - 1);
  const askFor: "numerator" | "denominator" =
    variant === "numerator" || variant === "denominator" ? variant : rng() < 0.5 ? "numerator" : "denominator";
  return { numerator, denominator, askFor };
}

function validateParams(params: IdentifyPartParams): string[] {
  const issues: string[] = [];
  if (params.denominator < 2) issues.push("denominator must be at least 2");
  if (params.numerator < 1) issues.push("numerator must be at least 1");
  if (params.numerator >= params.denominator) issues.push("numerator must be less than denominator (a proper fraction)");
  if (params.askFor !== "numerator" && params.askFor !== "denominator") issues.push("askFor must be 'numerator' or 'denominator'");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const fractionMeaningIdentifyPartFamily: ExerciseFamilyDefinition<IdentifyPartParams, DecimalField> = {
  familyId: "fraction-meaning.identify-part.v1",
  generatorVersion: "fraction-meaning-identify-part-v1",
  supportedLessonCodes: ["HF-MAT-C-02-01"],
  requiredConcepts: ["taeller-og-naevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext, difficulty, variant): IdentifyPartParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, variant);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-meaning.identify-part.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of params.numerator or params.denominator depending on askFor — there is no derived value to independently re-check",

  buildPromptDa(params): string {
    const label = params.askFor === "numerator" ? "tælleren" : "nævneren";
    return `I brøken ${params.numerator}/${params.denominator}, hvad er ${label}?`;
  },

  buildAnswerKey(params): DecimalField {
    const expected = params.askFor === "numerator" ? params.numerator : params.denominator;
    return { kind: "decimal", expected, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params): string {
    if (params.askFor === "numerator") {
      return `Tælleren står over brøkstregen og angiver, hvor mange dele der er valgt: ${params.numerator}.`;
    }
    return `Nævneren står under brøkstregen og angiver, hvor mange lige store dele helheden er delt i: ${params.denominator}.`;
  },

  buildHintsDa(): string[] {
    return ["Tælleren står over brøkstregen (antal valgte dele). Nævneren står under brøkstregen (antal lige store dele i helheden)."];
  },
};
