import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-construction.measure-area-height-median.v1 — HF-MAT-C-18-09
 * ("Måling af areal, højde og median"). Places the base along the
 * x-axis (baseP1=(0,0), baseP2=(baseLength,0)) with the apex at
 * (apexX,apexY) — exactly the manuscript's own coordinate setup
 * (A=(0,0), B=(8,0), C=(3,4)) — and asks for the height from the apex,
 * the median from the apex, or the area, matching the manuscript's own
 * trio of asks. Shares its underlying distance-formula arithmetic with
 * `triangle-basics.median-length.v1` (HF-MAT-C-14-10), but is kept as
 * its own family rather than extending that one's `supportedLessonCodes`
 * — 14-10 asks ONLY for the median, while this lesson explicitly
 * teaches all three measurements together as one combined skill (its
 * own manuscript: "finde trekantens areal, højden fra C og medianen fra
 * C" in the same breath) — the same "same shape, still its own family"
 * precedent as `triangle-trig.compute-side-sin/cos/tan.v1` in chapter 17.
 */

const PYTHAGOREAN_TRIPLES: readonly [number, number][] = [
  [3, 4],
  [6, 8],
  [5, 12],
  [8, 15],
];

export type MeasureAreaHeightMedianParams = { baseLength: number; apexX: number; apexY: number; askFor: "height" | "median" | "area" };

function height(params: MeasureAreaHeightMedianParams): number {
  return Math.abs(params.apexY);
}

function area(params: MeasureAreaHeightMedianParams): number {
  return 0.5 * params.baseLength * height(params);
}

function median(params: MeasureAreaHeightMedianParams): number {
  return Math.hypot(params.apexX - params.baseLength / 2, params.apexY);
}

function buildCandidate(rng: Rng): MeasureAreaHeightMedianParams {
  const baseLength = randInt(rng, 6, 16) * 2; // even, so baseLength/2 is whole
  let apexX: number;
  let apexY: number;
  if (rng() < 0.5) {
    const [leg1, leg2] = pick(rng, PYTHAGOREAN_TRIPLES);
    const [dx, dy] = rng() < 0.5 ? [leg1, leg2] : [leg2, leg1];
    apexX = baseLength / 2 + (rng() < 0.5 ? dx : -dx);
    apexY = dy;
  } else {
    apexX = randInt(rng, -10, baseLength + 10);
    apexY = randInt(rng, 1, 12);
  }
  return { baseLength, apexX, apexY, askFor: pick(rng, ["height", "median", "area"] as const) };
}

function validateParams(params: MeasureAreaHeightMedianParams): string[] {
  const issues: string[] = [];
  if (!(params.baseLength > 0)) issues.push("baseLength must be positive");
  if (!(params.apexY !== 0)) issues.push("apexY must be non-zero — the three points must not be collinear");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleConstructionMeasureAreaHeightMedianFamily: ExerciseFamilyDefinition<MeasureAreaHeightMedianParams, DecimalField> = {
  familyId: "triangle-construction.measure-area-height-median.v1",
  generatorVersion: "triangle-construction-measure-area-height-median-v1",
  supportedLessonCodes: ["HF-MAT-C-18-09"],
  requiredConcepts: ["trekantens-hoejde-fra-koordinater", "median-til-midtpunkt", "afstandsformel", "trekantens-areal"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): MeasureAreaHeightMedianParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-construction.measure-area-height-median.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation inline (plain arithmetic on the raw
    // coordinates), not a call to this file's own height/area/median
    // helpers — a bug in one of those would otherwise "agree" with itself.
    const h = Math.abs(params.apexY);
    const expected = params.askFor === "height" ? h : params.askFor === "area" ? 0.5 * params.baseLength * h : Math.sqrt((params.apexX - params.baseLength / 2) ** 2 + params.apexY ** 2);
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "triangle-construction.measure-area-height-median.v1");
  },

  buildPromptDa(params) {
    const intro = `En trekant ABC er konstrueret med A=(0,0), B=(${formatNumberDa(params.baseLength)},0) og C=(${formatNumberDa(params.apexX)},${formatNumberDa(params.apexY)}) (koordinater i cm).`;
    if (params.askFor === "height") return `${intro} Find højden fra C ned til siden AB. (afrund til 2 decimaler)`;
    if (params.askFor === "area") return `${intro} Find trekantens areal. (afrund til 2 decimaler)`;
    return `${intro} Find medianen fra C til siden AB. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    const raw = params.askFor === "height" ? height(params) : params.askFor === "area" ? area(params) : median(params);
    return { kind: "decimal", expected: Math.round(raw * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const h = height(params);
    const hRounded = formatNumberDa(Math.round(h * 100) / 100);
    if (params.askFor === "height") {
      return `AB ligger langs x-aksen, så den vinkelrette afstand fra C ned til AB er netop C's talnumeriske y-koordinat: højden = |${formatNumberDa(params.apexY)}| = ${hRounded} cm.`;
    }
    if (params.askFor === "area") {
      const areaValue = formatNumberDa(Math.round(area(params) * 100) / 100);
      return `Højden fra C er |${formatNumberDa(params.apexY)}| = ${hRounded} cm. Areal = ½·AB·højde = ½·${formatNumberDa(params.baseLength)}·${hRounded} = ${areaValue} cm².`;
    }
    const mx = params.baseLength / 2;
    const dx = params.apexX - mx;
    const rawMedian = median(params);
    const roundedMedian = Math.round(rawMedian * 100) / 100;
    const medianValue = formatNumberDa(roundedMedian);
    // "=" when dx and apexY happen to form a Pythagorean pair (median is
    // then an exact integer, e.g. the manuscript's own 1-4-√17 case is
    // NOT exact, but a generated 3-4-5 pair would be) — "≈" otherwise.
    const sign = Math.abs(rawMedian - roundedMedian) < 1e-9 ? "=" : "≈";
    return `Midtpunktet M af AB er (${formatNumberDa(mx)},0). Fra C til M er der ${formatNumberDa(Math.abs(dx))} cm vandret og ${formatNumberDa(Math.abs(params.apexY))} cm lodret. Medianen CM = √(${formatNumberDa(Math.abs(dx))}²+${formatNumberDa(Math.abs(params.apexY))}²) ${sign} ${medianValue} cm.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "height") return ["AB ligger langs x-aksen — højden fra C er derfor simpelthen den numeriske værdi af C's y-koordinat."];
    if (params.askFor === "area") return ["Find først højden (C's y-koordinat), og brug derefter T=½·g·h."];
    return ["Find først midtpunktet M af AB, og brug derefter afstandsformlen (Pythagoras) på C og M."];
  },

  boundaryParams() {
    return [
      { baseLength: 8, apexX: 3, apexY: 4, askFor: "height" }, // manuscript: højde=4
      { baseLength: 8, apexX: 3, apexY: 4, askFor: "area" }, // manuscript: areal=16
      { baseLength: 8, apexX: 3, apexY: 4, askFor: "median" }, // manuscript: median≈4,12
      { baseLength: 8, apexX: 4, apexY: 5, askFor: "height" }, // manuscript's own "C flyttes" case: højde=median=5
    ];
  },
};
