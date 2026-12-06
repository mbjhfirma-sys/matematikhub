import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * triangle-basics.opposite-side-or-angle.v1 — HF-MAT-C-14-03 ("Trekantens
 * opbygning og notation"). Tests the manuscript's own core rule ("det
 * tilsvarende lille bogstav navngiver siden over for vinklen") in its
 * more genuinely testable direction: given a side by its two endpoint
 * letters (e.g. "BC"), name the vertex/angle it lies opposite to — not
 * the near-trivial "just lowercase the vertex letter" direction. Fixed
 * vertex labels A, B, C, matching the manuscript's own fixed diagram.
 */

const OPPOSITE_SIDE_ENDPOINTS: Record<"A" | "B" | "C", readonly [string, string]> = {
  A: ["B", "C"],
  B: ["A", "C"],
  C: ["A", "B"],
};
const VERTICES: ("A" | "B" | "C")[] = ["A", "B", "C"];

export type OppositeSideParams = { oppositeVertex: "A" | "B" | "C"; sideLengthCm: number };

function validateParams(params: OppositeSideParams): string[] {
  const issues: string[] = [];
  if (!VERTICES.includes(params.oppositeVertex)) issues.push("oppositeVertex must be A, B or C");
  if (!(params.sideLengthCm > 0)) issues.push("sideLengthCm must be positive");
  return issues;
}

function buildCandidate(rng: Rng): OppositeSideParams {
  return { oppositeVertex: pick(rng, VERTICES), sideLengthCm: randInt(rng, 3, 15) };
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleBasicsOppositeSideOrAngleFamily: ExerciseFamilyDefinition<OppositeSideParams, CategoricalField> = {
  familyId: "triangle-basics.opposite-side-or-angle.v1",
  generatorVersion: "triangle-basics-opposite-side-or-angle-v1",
  supportedLessonCodes: ["HF-MAT-C-14-03"],
  requiredConcepts: ["trekant-side-vinkel-notation"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): OppositeSideParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-basics.opposite-side-or-angle.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const [e1, e2] = OPPOSITE_SIDE_ENDPOINTS[params.oppositeVertex];
    // Independent recomputation: the opposite vertex is whichever of A/B/C
    // is NOT one of the side's own two endpoints — re-derived from the
    // endpoint letters themselves, not by trusting params.oppositeVertex.
    const recomputed = VERTICES.find((v) => v !== e1 && v !== e2);
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `opposite-side-or-angle: side ${e1}${e2} independently has opposite vertex "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    const [e1, e2] = OPPOSITE_SIDE_ENDPOINTS[params.oppositeVertex];
    return `I en trekant ABC er siden ${e1}${e2} lig med ${params.sideLengthCm} cm. Hvilket hjørne (hvilken vinkel) ligger denne side over for?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [params.oppositeVertex], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const [e1, e2] = OPPOSITE_SIDE_ENDPOINTS[params.oppositeVertex];
    return `Siden ${e1}${e2} rører ikke hjørnet ${params.oppositeVertex} — det er den eneste side, der ikke gør. Derfor ligger den over for vinkel ${params.oppositeVertex} (og kunne også kaldes lille ${params.oppositeVertex.toLowerCase()}).`;
  },

  buildHintsDa() {
    return ["Find det hjørne, siden IKKE rører ved — det er det hjørne (den vinkel), siden ligger over for."];
  },

  boundaryParams() {
    return [
      { oppositeVertex: "A", sideLengthCm: 6 },
      { oppositeVertex: "B", sideLengthCm: 6 },
      { oppositeVertex: "C", sideLengthCm: 6 },
    ];
  },
};
