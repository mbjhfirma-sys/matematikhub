import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-basics.median-length.v1 — HF-MAT-C-14-10 ("Medianen i en
 * trekant"). A direct, manuscript-faithful equivalent of "construct it
 * in a dynamic geometry program and measure": places B=(0,0), C=(bx,0),
 * A=(ax,ay) exactly as the manuscript's own worked example does
 * (B=(0,0), C=(10,0), A=(2,4)), finds M (the midpoint of BC), and
 * computes AM via the distance formula/Pythagoras — rather than building
 * a bespoke draggable-construction widget for one lesson. About half of
 * generated instances use a known Pythagorean triple for the horizontal/
 * vertical offset from M (clean integer answer, matching the
 * manuscript's own 3-4-5 example); the rest allow a genuinely irrational
 * length, rounded like every other geometry family in this chapter.
 */

const PYTHAGOREAN_TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
];

export type MedianLengthParams = { bx: number; ax: number; ay: number };

function medianLength(params: MedianLengthParams): number {
  const dx = params.ax - params.bx / 2;
  const dy = params.ay;
  return Math.sqrt(dx * dx + dy * dy);
}

function buildCandidate(rng: Rng): MedianLengthParams {
  const bx = randInt(rng, 6, 16) * 2; // even, so bx/2 is a whole number
  let dx: number;
  let dy: number;
  if (rng() < 0.5) {
    const triple = pick(rng, PYTHAGOREAN_TRIPLES);
    const [leg1, leg2] = rng() < 0.5 ? [triple[0], triple[1]] : [triple[1], triple[0]];
    dx = rng() < 0.5 ? leg1 : -leg1;
    dy = leg2;
  } else {
    dx = randInt(rng, -12, 12);
    dy = randInt(rng, 1, 12);
  }
  return { bx, ax: bx / 2 + dx, ay: dy };
}

function validateParams(params: MedianLengthParams): string[] {
  const issues: string[] = [];
  if (!(params.bx > 0)) issues.push("bx (length BC) must be positive");
  if (!(params.ay !== 0)) issues.push("ay must be non-zero — A, B and C must not be collinear");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleBasicsMedianLengthFamily: ExerciseFamilyDefinition<MedianLengthParams, DecimalField> = {
  familyId: "triangle-basics.median-length.v1",
  generatorVersion: "triangle-basics-median-length-v1",
  supportedLessonCodes: ["HF-MAT-C-14-10"],
  requiredConcepts: ["median-til-midtpunkt", "afstandsformel"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): MedianLengthParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-basics.median-length.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const mx = params.bx / 2;
    const expected = Math.sqrt((params.ax - mx) ** 2 + params.ay ** 2);
    return verifyByRecomputation(answerKey.expected, Math.round(expected * 100) / 100, 0.01, "triangle-basics.median-length.v1");
  },

  buildPromptDa(params) {
    return `En trekant ABC har hjørnerne B=(0,0), C=(${formatNumberDa(params.bx)},0) og A=(${formatNumberDa(params.ax)},${formatNumberDa(params.ay)}) (koordinater i cm). Hvor lang er medianen fra A til siden BC?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(medianLength(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const mx = params.bx / 2;
    const dx = params.ax - mx;
    const length = medianLength(params);
    return `Midtpunktet M af BC er (${formatNumberDa(mx)},0). Fra A til M er der ${formatNumberDa(Math.abs(dx))} cm vandret og ${formatNumberDa(Math.abs(params.ay))} cm lodret. Medianens længde AM = √(${formatNumberDa(Math.abs(dx))}²+${formatNumberDa(Math.abs(params.ay))}²) = √${formatNumberDa(dx * dx + params.ay * params.ay)} ≈ ${formatNumberDa(Math.round(length * 100) / 100)} cm.`;
  },

  buildHintsDa() {
    return ["Find først midtpunktet M af BC: M=((B+C)/2, 0).", "Brug afstandsformlen (Pythagoras) på A og M: AM=√((Δx)²+(Δy)²)."];
  },

  boundaryParams() {
    return [
      { bx: 10, ax: 2, ay: 4 }, // the manuscript's own worked example (AM=5)
      { bx: 12, ax: 6, ay: 1 },
      { bx: 20, ax: -4, ay: 10 },
    ];
  },
};
