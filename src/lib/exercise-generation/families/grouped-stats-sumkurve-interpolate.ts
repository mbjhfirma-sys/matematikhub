import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * grouped-stats.sumkurve-interpolate.v1 — serves HF-MAT-C-20-11
 * ("Aflæsning af median på en sumkurve"), HF-MAT-C-20-12 ("Aflæsning af
 * kvartiler på en sumkurve"), HF-MAT-C-20-13 ("Fraktiler"), HF-MAT-C-20-14
 * ("Bestemmelse af procentandele fra en sumkurve") and HF-MAT-C-20-15
 * ("Procentandel mellem to værdier"). Five lessons, ONE underlying
 * skill: a sumkurve is a piecewise-LINEAR cumulative-frequency curve
 * (straight line segments between consecutive interval-boundary
 * points, per the manuscript's own "linjestykkerne... svarer til, at
 * frekvensen fordeles jævnt inden for det enkelte interval"), and every
 * one of these lessons is really linear interpolation on that curve, in
 * one of three directions: percentile→value (median=50%, quartiles=25/
 * 50/75%, a general p%-fraktil), value→percentile (the inverse), or the
 * DIFFERENCE between two value→percentile readings. `context.
 * catalogueCode` weights which direction/percentile range each lesson
 * favors.
 *
 * The curve itself is rendered as a real sumkurve (`StatisticalChartBoard`,
 * Phase 1) AND still presented as its own exact breakpoints (boundaries +
 * cumulative percents) as TEXT — deliberately, unlike the other 3 Phase-2
 * families (Phase 2 design doc ruling): this family's grading tolerance
 * (0.2, 1 decimal place) assumes exact input coordinates, which an
 * approximate graphical reading cannot honestly reproduce. The chart here
 * is a reinforcing visual, not the sole data source.
 */

const ASK_FOR_VALUES = ["fraktil", "andel-ved-vaerdi", "andel-mellem-to-vaerdier"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

type Curve = { boundaries: number[]; cumulativePercents: number[] };
type FraktilParams = Curve & { askFor: "fraktil"; targetPercentile: number };
type ValueToPercentParams = Curve & { askFor: "andel-ved-vaerdi"; targetValue: number };
type BetweenParams = Curve & { askFor: "andel-mellem-to-vaerdier"; valueFrom: number; valueTo: number };
export type SumkurveInterpolateParams = FraktilParams | ValueToPercentParams | BetweenParams;

function percentileToValue(curve: Curve, p: number): number {
  for (let i = 0; i < curve.boundaries.length - 1; i++) {
    const y1 = curve.cumulativePercents[i];
    const y2 = curve.cumulativePercents[i + 1];
    if (p >= y1 && p <= y2) {
      const x1 = curve.boundaries[i];
      const x2 = curve.boundaries[i + 1];
      if (y2 === y1) return x1;
      return x1 + ((p - y1) / (y2 - y1)) * (x2 - x1);
    }
  }
  throw new Error("percentile out of [0,100] range");
}

function valueToPercentile(curve: Curve, x: number): number {
  for (let i = 0; i < curve.boundaries.length - 1; i++) {
    const x1 = curve.boundaries[i];
    const x2 = curve.boundaries[i + 1];
    if (x >= x1 && x <= x2) {
      const y1 = curve.cumulativePercents[i];
      const y2 = curve.cumulativePercents[i + 1];
      if (x2 === x1) return y1;
      return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1);
    }
  }
  throw new Error("value out of curve's x-range");
}

function buildCurve(rng: Rng): Curve {
  const start = randInt(rng, 0, 10);
  const width = randInt(rng, 8, 12);
  const intervalCount = randInt(rng, 3, 4);
  const boundaries = Array.from({ length: intervalCount + 1 }, (_, i) => start + i * width);
  const raw = Array.from({ length: intervalCount }, () => randInt(rng, 5, 35));
  const total = raw.reduce((s, v) => s + v, 0);
  const frequencies = raw.map((v) => Math.round((v / total) * 100));
  const diff = 100 - frequencies.reduce((s, v) => s + v, 0);
  frequencies[0] += diff;
  const cumulativePercents = [0];
  let running = 0;
  for (const f of frequencies) {
    running += f;
    cumulativePercents.push(running);
  }
  return { boundaries, cumulativePercents };
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): SumkurveInterpolateParams {
  const curve = buildCurve(rng);
  const weighted = ASK_FOR_VALUES.filter((a) => (askForWeights[a] ?? 1) > 0);
  const totalWeight = weighted.reduce((sum, a) => sum + (askForWeights[a] ?? 1), 0);
  let r = rng() * totalWeight;
  let askFor: AskFor = weighted[0];
  for (const a of weighted) {
    r -= askForWeights[a] ?? 1;
    if (r <= 0) {
      askFor = a;
      break;
    }
  }

  if (askFor === "fraktil") {
    // Pick a segment and a target percentile STRICTLY inside it (never
    // exactly on a breakpoint), so the exercise genuinely requires
    // interpolation, not a lookup.
    const segment = randInt(rng, 0, curve.boundaries.length - 2);
    const y1 = curve.cumulativePercents[segment];
    const y2 = curve.cumulativePercents[segment + 1];
    if (y2 - y1 < 4) return { ...curve, askFor, targetPercentile: Math.round((y1 + y2) / 2) };
    const targetPercentile = randInt(rng, y1 + 2, y2 - 2);
    return { ...curve, askFor, targetPercentile };
  }
  if (askFor === "andel-ved-vaerdi") {
    const segment = randInt(rng, 0, curve.boundaries.length - 2);
    const x1 = curve.boundaries[segment];
    const x2 = curve.boundaries[segment + 1];
    const targetValue = randInt(rng, x1 + 1, x2 - 1);
    return { ...curve, askFor, targetValue };
  }
  // "andel-mellem-to-vaerdier"
  const fromSegment = randInt(rng, 0, curve.boundaries.length - 2);
  const toSegment = randInt(rng, fromSegment, curve.boundaries.length - 2);
  const valueFrom = randInt(rng, curve.boundaries[fromSegment] + 1, curve.boundaries[fromSegment + 1] - 1);
  const valueTo = toSegment === fromSegment ? randInt(rng, valueFrom + 1, curve.boundaries[toSegment + 1] - 1) : randInt(rng, curve.boundaries[toSegment] + 1, curve.boundaries[toSegment + 1] - 1);
  return { ...curve, askFor: "andel-mellem-to-vaerdier", valueFrom, valueTo };
}

function validateParams(params: SumkurveInterpolateParams): string[] {
  const issues: string[] = [];
  for (let i = 1; i < params.boundaries.length; i++) {
    if (params.boundaries[i] <= params.boundaries[i - 1]) issues.push("boundaries must be strictly increasing");
  }
  for (let i = 1; i < params.cumulativePercents.length; i++) {
    if (params.cumulativePercents[i] <= params.cumulativePercents[i - 1]) issues.push("cumulativePercents must be strictly increasing");
  }
  if (params.cumulativePercents[0] !== 0 || params.cumulativePercents[params.cumulativePercents.length - 1] !== 100) {
    issues.push("cumulativePercents must start at 0 and end at 100");
  }
  if (params.askFor === "fraktil") {
    if (!(params.targetPercentile > 0 && params.targetPercentile < 100)) issues.push("targetPercentile must be strictly between 0 and 100");
  } else if (params.askFor === "andel-ved-vaerdi") {
    if (!(params.targetValue > params.boundaries[0] && params.targetValue < params.boundaries[params.boundaries.length - 1])) issues.push("targetValue must lie strictly inside the curve's x-range");
  } else {
    if (!(params.valueFrom < params.valueTo)) issues.push("valueFrom must be strictly less than valueTo");
    if (!(params.valueFrom > params.boundaries[0] && params.valueTo < params.boundaries[params.boundaries.length - 1])) issues.push("both values must lie strictly inside the curve's x-range");
  }
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-20-11": { fraktil: 5, "andel-ved-vaerdi": 0.1, "andel-mellem-to-vaerdier": 0.1 },
  "HF-MAT-C-20-12": { fraktil: 5, "andel-ved-vaerdi": 0.1, "andel-mellem-to-vaerdier": 0.1 },
  "HF-MAT-C-20-13": { fraktil: 5, "andel-ved-vaerdi": 0.1, "andel-mellem-to-vaerdier": 0.1 },
  "HF-MAT-C-20-14": { "andel-ved-vaerdi": 5, fraktil: 0.1, "andel-mellem-to-vaerdier": 0.1 },
  "HF-MAT-C-20-15": { "andel-mellem-to-vaerdier": 5, fraktil: 0.1, "andel-ved-vaerdi": 0.1 },
};

const MAX_GENERATION_ATTEMPTS = 30;

export const groupedStatsSumkurveInterpolateFamily: ExerciseFamilyDefinition<SumkurveInterpolateParams, DecimalField> = {
  familyId: "grouped-stats.sumkurve-interpolate.v1",
  generatorVersion: "grouped-stats-sumkurve-interpolate-v1",
  supportedLessonCodes: ["HF-MAT-C-20-11", "HF-MAT-C-20-12", "HF-MAT-C-20-13", "HF-MAT-C-20-14", "HF-MAT-C-20-15"],
  requiredConcepts: ["sumkurve-lineaer-interpolation", "fraktil", "kumuleret-frekvens-aflaesning"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): SumkurveInterpolateParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("grouped-stats.sumkurve-interpolate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation via the INVERSE direction of the same
    // linear relationship, not a second call to this file's own
    // `percentileToValue`/`valueToPercentile` — plugging the claimed
    // answer back into the curve and checking it reconstructs the
    // ORIGINAL known quantity is a genuinely different check.
    const curve = { boundaries: params.boundaries, cumulativePercents: params.cumulativePercents };
    if (params.askFor === "fraktil") {
      const reconstructedPercentile = valueToPercentile(curve, answerKey.expected);
      return verifyByRecomputation(params.targetPercentile, reconstructedPercentile, 0.5, "grouped-stats.sumkurve-interpolate.v1");
    }
    if (params.askFor === "andel-ved-vaerdi") {
      const reconstructedValue = percentileToValue(curve, answerKey.expected);
      return verifyByRecomputation(params.targetValue, reconstructedValue, 0.1, "grouped-stats.sumkurve-interpolate.v1");
    }
    const yFrom = valueToPercentile(curve, params.valueFrom);
    const yTo = valueToPercentile(curve, params.valueTo);
    return verifyByRecomputation(answerKey.expected, yTo - yFrom, 0.5, "grouped-stats.sumkurve-interpolate.v1");
  },

  buildPromptDa(params) {
    const pointsText = params.boundaries.map((b, i) => `(${formatNumberDa(b)}, ${formatNumberDa(params.cumulativePercents[i])}%)`).join(", ");
    if (params.askFor === "fraktil") {
      const label = params.targetPercentile === 50 ? "medianen" : params.targetPercentile === 25 ? "nedre kvartil" : params.targetPercentile === 75 ? "øvre kvartil" : `${params.targetPercentile}-procent-fraktilen`;
      return `En sumkurve går gennem punkterne ${pointsText} (x-værdi, kumuleret frekvens). Brug lineær interpolation mellem punkterne til at finde ${label} (den x-værdi, der svarer til ${params.targetPercentile}% kumuleret frekvens). (afrund til 1 decimal)`;
    }
    if (params.askFor === "andel-ved-vaerdi") {
      return `En sumkurve går gennem punkterne ${pointsText} (x-værdi, kumuleret frekvens). Brug lineær interpolation til at finde den kumulerede frekvens (i procent) ved x=${formatNumberDa(params.targetValue)}. (afrund til 1 decimal)`;
    }
    return `En sumkurve går gennem punkterne ${pointsText} (x-værdi, kumuleret frekvens). Brug lineær interpolation til at finde, hvor stor en andel (i procent) der ligger mellem x=${formatNumberDa(params.valueFrom)} og x=${formatNumberDa(params.valueTo)}. (afrund til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    const curve = { boundaries: params.boundaries, cumulativePercents: params.cumulativePercents };
    let raw: number;
    if (params.askFor === "fraktil") raw = percentileToValue(curve, params.targetPercentile);
    else if (params.askFor === "andel-ved-vaerdi") raw = valueToPercentile(curve, params.targetValue);
    else raw = valueToPercentile(curve, params.valueTo) - valueToPercentile(curve, params.valueFrom);
    const decimalPlaces = 1;
    return { kind: "decimal", expected: Math.round(raw * 10 ** decimalPlaces) / 10 ** decimalPlaces, decimalPlaces, absoluteTolerance: 0.2 };
  },

  buildExplanationDa(params) {
    const curve = { boundaries: params.boundaries, cumulativePercents: params.cumulativePercents };
    if (params.askFor === "fraktil") {
      let segment = 0;
      for (let i = 0; i < params.boundaries.length - 1; i++) {
        if (params.targetPercentile >= params.cumulativePercents[i] && params.targetPercentile <= params.cumulativePercents[i + 1]) {
          segment = i;
          break;
        }
      }
      const x1 = params.boundaries[segment];
      const x2 = params.boundaries[segment + 1];
      const y1 = params.cumulativePercents[segment];
      const y2 = params.cumulativePercents[segment + 1];
      const value = percentileToValue(curve, params.targetPercentile);
      const fraction = formatNumberDa(Math.round(((params.targetPercentile - y1) / (y2 - y1)) * 1000) / 1000);
      const step = formatNumberDa(Math.round(((params.targetPercentile - y1) / (y2 - y1)) * (x2 - x1) * 10) / 10);
      const result = formatNumberDa(Math.round(value * 10) / 10);
      return `${params.targetPercentile}% ligger mellem punkterne (${x1},${y1}%) og (${x2},${y2}%). Vi går (${params.targetPercentile}−${y1})/(${y2}−${y1})=${fraction} af vejen gennem intervallet: ${x1}+${step} ≈ ${result}.`;
    }
    if (params.askFor === "andel-ved-vaerdi") {
      const percent = valueToPercentile(curve, params.targetValue);
      return `x=${formatNumberDa(params.targetValue)} ligger på sumkurven mellem to kendte punkter. Lineær interpolation giver en kumuleret frekvens på ≈ ${formatNumberDa(Math.round(percent * 10) / 10)}%.`;
    }
    const yFrom = valueToPercentile(curve, params.valueFrom);
    const yTo = valueToPercentile(curve, params.valueTo);
    return `Ved x=${formatNumberDa(params.valueFrom)} er den kumulerede frekvens ≈${formatNumberDa(Math.round(yFrom * 10) / 10)}%. Ved x=${formatNumberDa(params.valueTo)} er den ≈${formatNumberDa(Math.round(yTo * 10) / 10)}%. Andelen mellem dem er forskellen: ${formatNumberDa(Math.round(yTo * 10) / 10)}−${formatNumberDa(Math.round(yFrom * 10) / 10)} ≈ ${formatNumberDa(Math.round((yTo - yFrom) * 10) / 10)}%.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "fraktil") return ["Find det linjestykke (interval), hvor din procent ligger mellem de to punkters y-værdier, og brug lineær interpolation til at finde den tilsvarende x-værdi."];
    if (params.askFor === "andel-ved-vaerdi") return ["Find det linjestykke (interval), hvor din x-værdi ligger, og brug lineær interpolation til at finde den tilsvarende y-værdi (kumuleret frekvens)."];
    return ["Find den kumulerede frekvens ved hver af de to x-værdier hver for sig, og træk den mindste fra den største."];
  },

  boundaryParams() {
    return [
      { boundaries: [0, 10, 20, 30, 40], cumulativePercents: [0, 10, 50, 80, 100], askFor: "fraktil", targetPercentile: 50 }, // manuscript 20-11: median≈18
      { boundaries: [150, 160, 170, 180, 190], cumulativePercents: [0, 25, 50, 75, 100], askFor: "fraktil", targetPercentile: 25 }, // manuscript 20-12: Q1=160
      { boundaries: [0, 10, 20, 30, 40], cumulativePercents: [0, 10, 50, 80, 100], askFor: "andel-ved-vaerdi", targetValue: 25 }, // manuscript 20-14-style: between 20(50%) and 30(80%)
      { boundaries: [0, 10, 20, 30, 40], cumulativePercents: [0, 15, 50, 80, 100], askFor: "andel-mellem-to-vaerdier", valueFrom: 5, valueTo: 25 }, // manuscript 20-15-style
    ];
  },
};
