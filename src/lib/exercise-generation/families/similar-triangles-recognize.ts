import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * similar-triangles.recognize.v1 — HF-MAT-C-15-01 ("Hvad er ensvinklede
 * trekanter?"). Mirrors the manuscript's own practice shape directly:
 * two angles per triangle (the third always follows from the vinkelsum-
 * regel), decide "ja" or "nej" — including the manuscript's own explicit
 * counter-example lesson (sharing one right angle is NOT enough; all
 * three pairs must match).
 */

export type SimilarTrianglesRecognizeParams = { angle1a: number; angle1b: number; angle2a: number; angle2b: number };

function thirdAngle(a: number, b: number): number {
  return 180 - a - b;
}

function sortedAngles(a: number, b: number): [number, number, number] {
  return [a, b, thirdAngle(a, b)].sort((x, y) => x - y) as [number, number, number];
}

function isSimilar(params: SimilarTrianglesRecognizeParams): boolean {
  const [x1, y1, z1] = sortedAngles(params.angle1a, params.angle1b);
  const [x2, y2, z2] = sortedAngles(params.angle2a, params.angle2b);
  return x1 === x2 && y1 === y2 && z1 === z2;
}

function buildValidTriangleAngles(rng: Rng): [number, number, number] {
  const a = randInt(rng, 10, 150);
  const bMax = Math.max(10, 169 - a);
  const b = randInt(rng, 10, bMax);
  return [a, b, thirdAngle(a, b)];
}

const MAX_INTERNAL_ATTEMPTS = 10;

function buildCandidate(rng: Rng): SimilarTrianglesRecognizeParams {
  const [a1, b1, c1] = buildValidTriangleAngles(rng);
  if (rng() < 0.5) {
    // Similar case: triangle 2 shares the exact same angle set, revealed
    // in a shuffled order (simulating a rotated/reflected presentation).
    const shuffled = [a1, b1, c1].sort(() => rng() - 0.5);
    return { angle1a: a1, angle1b: b1, angle2a: shuffled[0], angle2b: shuffled[1] };
  }
  // Not-similar case: an independently generated triangle, re-rolled on
  // the rare chance it accidentally shares the same angle set.
  for (let attempt = 0; attempt < MAX_INTERNAL_ATTEMPTS; attempt++) {
    const [a2, b2] = buildValidTriangleAngles(rng);
    const candidate = { angle1a: a1, angle1b: b1, angle2a: a2, angle2b: b2 };
    if (!isSimilar(candidate)) return candidate;
  }
  // Exceedingly unlikely fallback: nudge one angle by 1 degree.
  return { angle1a: a1, angle1b: b1, angle2a: a1 + 1, angle2b: b1 };
}

function validateParams(params: SimilarTrianglesRecognizeParams): string[] {
  const issues: string[] = [];
  if (!(params.angle1a > 0 && params.angle1a < 180)) issues.push("angle1a must be in (0,180)");
  if (!(params.angle1b > 0 && params.angle1b < 180)) issues.push("angle1b must be in (0,180)");
  if (!(params.angle1a + params.angle1b < 180)) issues.push("angle1a+angle1b must be less than 180");
  if (!(params.angle2a > 0 && params.angle2a < 180)) issues.push("angle2a must be in (0,180)");
  if (!(params.angle2b > 0 && params.angle2b < 180)) issues.push("angle2b must be in (0,180)");
  if (!(params.angle2a + params.angle2b < 180)) issues.push("angle2a+angle2b must be less than 180");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const similarTrianglesRecognizeFamily: ExerciseFamilyDefinition<SimilarTrianglesRecognizeParams, CategoricalField> = {
  familyId: "similar-triangles.recognize.v1",
  generatorVersion: "similar-triangles-recognize-v1",
  supportedLessonCodes: ["HF-MAT-C-15-01"],
  requiredConcepts: ["ensvinklede-trekanter-vinkelsaet"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SimilarTrianglesRecognizeParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("similar-triangles.recognize.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = isSimilar(params) ? "ja" : "nej";
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `similar-triangles.recognize: independently classifies as "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `Trekant 1 har vinklerne ${params.angle1a}° og ${params.angle1b}°. Trekant 2 har vinklerne ${params.angle2a}° og ${params.angle2b}°. Er de to trekanter ensvinklede?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [isSimilar(params) ? "ja" : "nej"], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const [x1, y1, z1] = sortedAngles(params.angle1a, params.angle1b);
    const [x2, y2, z2] = sortedAngles(params.angle2a, params.angle2b);
    if (isSimilar(params)) {
      return `Trekant 1 har vinklerne ${params.angle1a}°, ${params.angle1b}° og ${180 - params.angle1a - params.angle1b}° (sorteret: ${x1}°,${y1}°,${z1}°). Trekant 2 har vinklerne ${params.angle2a}°, ${params.angle2b}° og ${180 - params.angle2a - params.angle2b}° (sorteret: ${x2}°,${y2}°,${z2}°) — samme sæt, så trekanterne er ensvinklede (JA).`;
    }
    return `Trekant 1's vinkler (sorteret: ${x1}°,${y1}°,${z1}°) og trekant 2's vinkler (sorteret: ${x2}°,${y2}°,${z2}°) er IKKE det samme sæt — trekanterne er derfor ikke ensvinklede (NEJ), selvom de kan dele én eller to vinkler.`;
  },

  buildHintsDa() {
    return [
      "Beregn først den tredje vinkel i hver trekant (180° minus de to andre).",
      "Sammenlign de to FULDE sæt af tre vinkler — det er ikke nok, at trekanterne deler én vinkel.",
    ];
  },

  boundaryParams() {
    return [
      { angle1a: 40, angle1b: 60, angle2a: 60, angle2b: 80 }, // the manuscript's own similar example
      { angle1a: 30, angle1b: 60, angle2a: 45, angle2b: 45 }, // the manuscript's own counter-example (both share 90°)
      { angle1a: 50, angle1b: 60, angle2a: 50, angle2b: 60 },
    ];
  },
};
