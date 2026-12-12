import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * trigonometry.similar-triangles-ratio.v1 — HF-MAT-C-17-01 ("Hvad er
 * trigonometri?"). The lesson's own point is NOT "compute a ratio" in
 * isolation, but that the ratio between two corresponding sides stays
 * IDENTICAL when the whole triangle is scaled — so every instance shows a
 * small triangle and a scaled-up copy (never just one), and the student
 * confirms the shared ratio, matching the manuscript's own worked example
 * (3/4/5 scaled ×2 to 6/8/10, ratio 0,75 both times). Distinct from
 * HF-MAT-C-17-18's `triangle-trig.table-value.v1`: that family looks up a
 * named trig function's value for a textbook angle; this one never names
 * sin/cos/tan at all — the angle itself is never given a number, because
 * the concept being tested is scale-invariance, not a specific function.
 */

export type SimilarTrianglesRatioParams = { opposite: number; adjacent: number; scaleFactor: number };

function ratio(params: SimilarTrianglesRatioParams): number {
  return params.opposite / params.adjacent;
}

function buildCandidate(rng: Rng): SimilarTrianglesRatioParams {
  const opposite = randInt(rng, 3, 12);
  let adjacent = randInt(rng, 3, 12);
  if (adjacent === opposite) adjacent += 1; // avoid a trivial ratio of exactly 1 every time
  const scaleFactor = pick(rng, [2, 3, 4] as const);
  return { opposite, adjacent, scaleFactor };
}

function validateParams(params: SimilarTrianglesRatioParams): string[] {
  const issues: string[] = [];
  if (!(params.opposite > 0) || !(params.adjacent > 0)) issues.push("opposite and adjacent must both be positive");
  if (!(params.scaleFactor > 1)) issues.push("scaleFactor must be greater than 1 — otherwise there is no real second triangle");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const trigonometrySimilarTrianglesRatioFamily: ExerciseFamilyDefinition<SimilarTrianglesRatioParams, DecimalField> = {
  familyId: "trigonometry.similar-triangles-ratio.v1",
  generatorVersion: "trigonometry-similar-triangles-ratio-v1",
  supportedLessonCodes: ["HF-MAT-C-17-01"],
  requiredConcepts: ["forhold-mellem-sider-er-konstant-for-ensvinklede-trekanter"],
  initialStage: "answer",
  pedagogicalPurpose: ["concept_introduction", "guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SimilarTrianglesRatioParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("trigonometry.similar-triangles-ratio.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Recomputes the SAME ratio from the scaled-up triangle's own sides
    // (opposite*k)/(adjacent*k), not just params.opposite/params.adjacent
    // again — an independent confirmation that scaling truly left the
    // ratio unchanged, not merely that the small triangle's own division
    // was done correctly.
    const scaledRatio = (params.opposite * params.scaleFactor) / (params.adjacent * params.scaleFactor);
    return verifyByRecomputation(answerKey.expected, scaledRatio, 0.01, "trigonometry.similar-triangles-ratio.v1");
  },

  buildPromptDa(params) {
    const bigOpposite = params.opposite * params.scaleFactor;
    const bigAdjacent = params.adjacent * params.scaleFactor;
    return `To retvinklede trekanter har samme spidse vinkel. Den lille trekant har en modstående katete på ${params.opposite} og en hosliggende katete på ${params.adjacent}. Den store trekant er ${params.scaleFactor} gange så stor og har derfor en modstående katete på ${bigOpposite} og en hosliggende katete på ${bigAdjacent}. Beregn forholdet modstående/hosliggende — det er det samme i begge trekanter. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(ratio(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const bigOpposite = params.opposite * params.scaleFactor;
    const bigAdjacent = params.adjacent * params.scaleFactor;
    const value = formatNumberDa(Math.round(ratio(params) * 100) / 100);
    return `I den lille trekant: ${params.opposite}/${params.adjacent} = ${value}. I den store trekant: ${bigOpposite}/${bigAdjacent} = ${value}. Forholdet er ens, selv om trekanten er ${params.scaleFactor} gange større — netop fordi vinklen er den samme, er forholdet mellem siderne konstant.`;
  },

  buildHintsDa() {
    return ["Del den modstående katete med den hosliggende katete — gør det for begge trekanter, og sammenlign."];
  },

  boundaryParams() {
    return [
      { opposite: 3, adjacent: 4, scaleFactor: 2 }, // manuscript's own 3-4-5 example, scaled ×2
      { opposite: 4, adjacent: 3, scaleFactor: 3 },
    ];
  },
};
