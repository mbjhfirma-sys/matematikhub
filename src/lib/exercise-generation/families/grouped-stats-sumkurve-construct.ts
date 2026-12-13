import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField, OrderedListField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * grouped-stats.sumkurve-construct.v1 — HF-MAT-C-20-10 ("Hvad er en
 * sumkurve?"). Phase 2 §3's genuine chart CONSTRUCTION: the student is
 * given a grouped frequency table (interval boundaries + frequencies in
 * percent, never the cumulative percents — those are what placing the
 * points computes) and must build the sumkurve by placing each of the
 * n+1 breakpoints — (boundaries[0], 0), (boundaries[1], cum[0]), ...,
 * (boundaries[n], 100) — as real, draggable JSXGraph points
 * (`GeneratedSumkurveConstructionExercise.tsx`).
 *
 * The answer key is that derived point sequence, flattened to
 * `[x0, y0, x1, y1, ...]` as an `OrderedListField` of `2(n+1)`
 * `DecimalField`s — reusing the exact same answer-kind machinery as
 * `statistics-boxplot.construct.v1`, no new grading code.
 */

export type SumkurveConstructParams = { boundaries: number[]; frequenciesPercent: number[] };

function cumulativeFrom(frequenciesPercent: number[]): number[] {
  const cumulative = [0];
  let running = 0;
  for (const f of frequenciesPercent) {
    running += f;
    cumulative.push(running);
  }
  return cumulative;
}

function buildCandidate(rng: Rng): SumkurveConstructParams {
  const start = randInt(rng, 0, 10);
  const width = randInt(rng, 8, 12);
  const intervalCount = randInt(rng, 3, 4);
  const boundaries = Array.from({ length: intervalCount + 1 }, (_, i) => start + i * width);
  const raw = Array.from({ length: intervalCount }, () => randInt(rng, 5, 35));
  const total = raw.reduce((s, v) => s + v, 0);
  const frequenciesPercent = raw.map((v) => Math.round((v / total) * 100));
  const diff = 100 - frequenciesPercent.reduce((s, v) => s + v, 0);
  frequenciesPercent[0] += diff;
  return { boundaries, frequenciesPercent };
}

function validateParams(params: SumkurveConstructParams): string[] {
  const issues: string[] = [];
  for (let i = 1; i < params.boundaries.length; i++) {
    if (params.boundaries[i] <= params.boundaries[i - 1]) issues.push("boundaries must be strictly increasing");
  }
  if (params.boundaries.length !== params.frequenciesPercent.length + 1) {
    issues.push("boundaries must have exactly one more entry than frequenciesPercent");
  }
  if (params.frequenciesPercent.some((f) => f <= 0)) issues.push("every frequency must be positive");
  if (params.frequenciesPercent.reduce((s, v) => s + v, 0) !== 100) issues.push("frequenciesPercent must sum to exactly 100");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const groupedStatsSumkurveConstructFamily: ExerciseFamilyDefinition<SumkurveConstructParams, OrderedListField> = {
  familyId: "grouped-stats.sumkurve-construct.v1",
  generatorVersion: "grouped-stats-sumkurve-construct-v1",
  supportedLessonCodes: ["HF-MAT-C-20-10"],
  requiredConcepts: ["sumkurve-opbygning", "kumuleret-frekvens-punkter"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SumkurveConstructParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("grouped-stats.sumkurve-construct.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independently re-derive the same cumulative sequence from
    // `params.frequenciesPercent` (a fresh running-sum loop, not a call
    // into `buildAnswerKey`) and confirm the answer key matches it
    // pairwise, plus the sumkurve's own structural invariants (strictly
    // increasing x, non-decreasing y, starts at 0%, ends at 100%).
    const cumulative = cumulativeFrom(params.frequenciesPercent);
    const flat = answerKey.expected.map((f) => (f as DecimalField).expected);
    if (flat.length !== 2 * params.boundaries.length) {
      return { ok: false, detail: `grouped-stats.sumkurve-construct.v1: expected ${2 * params.boundaries.length} flattened values, got ${flat.length}` };
    }
    for (let i = 0; i < params.boundaries.length; i++) {
      const x = flat[2 * i];
      const y = flat[2 * i + 1];
      if (x !== params.boundaries[i]) return { ok: false, detail: `grouped-stats.sumkurve-construct.v1: point ${i}'s x is ${x}, expected boundary ${params.boundaries[i]}` };
      if (y !== cumulative[i]) return { ok: false, detail: `grouped-stats.sumkurve-construct.v1: point ${i}'s y is ${y}, expected cumulative ${cumulative[i]}` };
      if (i > 0 && y < flat[2 * (i - 1) + 1]) return { ok: false, detail: `grouped-stats.sumkurve-construct.v1: cumulative percent decreases at point ${i}` };
    }
    if (flat[1] !== 0) return { ok: false, detail: "grouped-stats.sumkurve-construct.v1: the curve must start at 0%" };
    if (flat[flat.length - 1] !== 100) return { ok: false, detail: "grouped-stats.sumkurve-construct.v1: the curve must end at 100%" };
    return { ok: true };
  },

  buildPromptDa(params) {
    const rows = params.boundaries.slice(0, -1).map((b, i) => `${b}-${params.boundaries[i + 1]}: ${params.frequenciesPercent[i]}%`).join(", ");
    return `Her er en grupperet tabel over rejsetider (minutter). Intervallerne og deres frekvenser er: ${rows}. Opbyg sumkurven ved at placere punkterne (intervalgrænse, kumuleret frekvens) korrekt.`;
  },

  buildAnswerKey(params): OrderedListField {
    const cumulative = cumulativeFrom(params.frequenciesPercent);
    const field = (value: number): DecimalField => ({ kind: "decimal", expected: value, decimalPlaces: 0, absoluteTolerance: 0 });
    const expected: DecimalField[] = [];
    for (let i = 0; i < params.boundaries.length; i++) {
      expected.push(field(params.boundaries[i]), field(cumulative[i]));
    }
    return { kind: "ordered_list", expected };
  },

  buildExplanationDa(params) {
    const cumulative = cumulativeFrom(params.frequenciesPercent);
    const pointsText = params.boundaries.map((b, i) => `(${b}, ${cumulative[i]}%)`).join(", ");
    return `Sumkurven starter ved (${params.boundaries[0]}, 0%) og lægger hvert intervals frekvens til, efterhånden som vi bevæger os mod højre: punkterne bliver ${pointsText}.`;
  },

  buildHintsDa() {
    return ["Start ved den laveste intervalgrænse med 0%. Ved hver efterfølgende grænse lægger du det pågældende intervals frekvens til den foregående kumulerede frekvens."];
  },

  boundaryParams() {
    return [{ boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20] }]; // manuscript's own worked example
  },
};
