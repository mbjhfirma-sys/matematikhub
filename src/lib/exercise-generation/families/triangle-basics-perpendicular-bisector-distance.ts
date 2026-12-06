import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-basics.perpendicular-bisector-distance.v1 — HF-MAT-C-14-12
 * ("Midtnormalen"). Directly reuses the manuscript's own worked-example
 * structure (a point P on the perpendicular bisector of AB, a known
 * perpendicular distance above the midpoint M) and its own Pythagoras
 * check (4,3 -> 5) — the defining EQUIDISTANCE property (PA=PB) is
 * exactly what gets computed and graded here, not merely asserted.
 * About half of generated instances use a known Pythagorean triple for
 * (half of AB, height above M) — a clean integer answer, matching the
 * manuscript's own example; the rest round like every other geometry
 * family in this chapter.
 */

const PYTHAGOREAN_TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
];

export type PerpendicularBisectorParams = { segmentLength: number; heightAboveMidpoint: number };

function distanceToEndpoint(params: PerpendicularBisectorParams): number {
  const half = params.segmentLength / 2;
  return Math.sqrt(half * half + params.heightAboveMidpoint * params.heightAboveMidpoint);
}

function buildCandidate(rng: Rng): PerpendicularBisectorParams {
  if (rng() < 0.5) {
    const triple = pick(rng, PYTHAGOREAN_TRIPLES);
    const [half, height] = rng() < 0.5 ? [triple[0], triple[1]] : [triple[1], triple[0]];
    return { segmentLength: half * 2, heightAboveMidpoint: height };
  }
  return { segmentLength: randInt(rng, 2, 15) * 2, heightAboveMidpoint: randInt(rng, 1, 15) };
}

function validateParams(params: PerpendicularBisectorParams): string[] {
  const issues: string[] = [];
  if (!(params.segmentLength > 0)) issues.push("segmentLength must be positive");
  if (!(params.heightAboveMidpoint > 0)) issues.push("heightAboveMidpoint must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleBasicsPerpendicularBisectorDistanceFamily: ExerciseFamilyDefinition<PerpendicularBisectorParams, DecimalField> = {
  familyId: "triangle-basics.perpendicular-bisector-distance.v1",
  generatorVersion: "triangle-basics-perpendicular-bisector-distance-v1",
  supportedLessonCodes: ["HF-MAT-C-14-12"],
  requiredConcepts: ["midtnormal-ligeafstand"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PerpendicularBisectorParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-basics.perpendicular-bisector-distance.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const half = params.segmentLength / 2;
    const expected = Math.sqrt(half * half + params.heightAboveMidpoint * params.heightAboveMidpoint);
    return verifyByRecomputation(answerKey.expected, Math.round(expected * 100) / 100, 0.01, "triangle-basics.perpendicular-bisector-distance.v1");
  },

  buildPromptDa(params) {
    return `Linjestykket AB er ${formatNumberDa(params.segmentLength)} cm langt. Et punkt P ligger på midtnormalen til AB, ${formatNumberDa(params.heightAboveMidpoint)} cm fra midtpunktet M (vinkelret på AB). Hvor langt er der fra P til A (og til B)?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(distanceToEndpoint(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const half = params.segmentLength / 2;
    const dist = distanceToEndpoint(params);
    return `AMP er en retvinklet trekant med kateterne ${formatNumberDa(half)} cm (halvdelen af AB) og ${formatNumberDa(params.heightAboveMidpoint)} cm (P's afstand til M). Pythagoras: PA = √(${formatNumberDa(half)}²+${formatNumberDa(params.heightAboveMidpoint)}²) = √${formatNumberDa(half * half + params.heightAboveMidpoint * params.heightAboveMidpoint)} ≈ ${formatNumberDa(Math.round(dist * 100) / 100)} cm. Trekant BMP har de samme to katetelængder, så PB er lige så langt — det er netop midtnormalens egenskab.`;
  },

  buildHintsDa() {
    return ["M er midtpunktet af AB, så AM = halvdelen af AB.", "AMP er en retvinklet trekant — brug Pythagoras på AM og højden til P."];
  },

  boundaryParams() {
    return [
      { segmentLength: 8, heightAboveMidpoint: 3 }, // the manuscript's own worked example (PA=PB=5)
      { segmentLength: 6, heightAboveMidpoint: 8 },
      { segmentLength: 10, heightAboveMidpoint: 1 },
    ];
  },
};
