import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * grouped-stats.histogram-read.v1 — HF-MAT-C-20-08 ("Histogram"). The
 * platform has no histogram-rendering widget (a genuine, noted gap —
 * see this lesson's own context file and the chapter's ledger entry),
 * so the histogram's own table (interval:frekvens, exactly as read off
 * a figure's block heights) is presented as text instead of a rendered
 * image — the same "text instead of a figure" approach chapter 19's
 * own box-plot families already established. Two templates: which
 * interval is tallest (the manuscript's own "mindset" question), and
 * the summed frequency across a contiguous RANGE of intervals (the
 * manuscript's own "første/sidste to intervaller" style question).
 */

const ASK_FOR_VALUES = ["hoejeste-interval", "sum-af-intervaller"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type HistogramReadParams = { boundaries: number[]; frequencies: number[]; fromIndex: number; toIndex: number; askFor: AskFor };

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): HistogramReadParams {
  const start = randInt(rng, 0, 10);
  const width = randInt(rng, 8, 12);
  const intervalCount = randInt(rng, 3, 5);
  const boundaries = Array.from({ length: intervalCount + 1 }, (_, i) => start + i * width);

  // Frequencies in whole percent, summing to 100, with a unique maximum
  // (so "which interval is tallest" is always unambiguous).
  const raw = Array.from({ length: intervalCount }, () => randInt(rng, 5, 35));
  const total = raw.reduce((s, v) => s + v, 0);
  const frequencies = raw.map((v) => Math.round((v / total) * 100));
  const diff = 100 - frequencies.reduce((s, v) => s + v, 0);
  frequencies[0] += diff; // keep the sum exactly 100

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

  const fromIndex = randInt(rng, 0, intervalCount - 1);
  const toIndex = randInt(rng, fromIndex, intervalCount - 1);
  return { boundaries, frequencies, fromIndex, toIndex, askFor };
}

function validateParams(params: HistogramReadParams): string[] {
  const issues: string[] = [];
  if (params.frequencies.length !== params.boundaries.length - 1) issues.push("frequencies must have one entry per interval");
  if (Math.abs(params.frequencies.reduce((s, v) => s + v, 0) - 100) > 1e-6) issues.push("frequencies must sum to 100");
  if (!(params.frequencies.every((f) => f > 0))) issues.push("every frequency must be positive");
  const sorted = [...params.frequencies].sort((a, b) => b - a);
  if (params.askFor === "hoejeste-interval" && sorted[0] === sorted[1]) issues.push("the maximum frequency must be unique for an unambiguous 'which interval is tallest' question");
  if (!(params.fromIndex >= 0 && params.toIndex < params.frequencies.length && params.fromIndex <= params.toIndex)) issues.push("fromIndex/toIndex out of range");
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-20-08": { "hoejeste-interval": 3, "sum-af-intervaller": 3 },
};

const MAX_GENERATION_ATTEMPTS = 30;

export const groupedStatsHistogramReadFamily: ExerciseFamilyDefinition<HistogramReadParams, AnswerField> = {
  familyId: "grouped-stats.histogram-read.v1",
  generatorVersion: "grouped-stats-histogram-read-v1",
  supportedLessonCodes: ["HF-MAT-C-20-08"],
  requiredConcepts: ["histogram-aflaesning", "intervalfrekvens-fra-blokhoejde"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): HistogramReadParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("grouped-stats.histogram-read.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.askFor === "hoejeste-interval") {
      let maxIndex = 0;
      for (let i = 1; i < params.frequencies.length; i++) if (params.frequencies[i] > params.frequencies[maxIndex]) maxIndex = i;
      const expected = `${params.boundaries[maxIndex]}-${params.boundaries[maxIndex + 1]}`;
      const claimed = (answerKey as { kind: "categorical"; accepted: string[] }).accepted[0];
      return claimed === expected ? { ok: true } : { ok: false, detail: `histogram-read: independently recomputed "${expected}", but the answer key claims "${claimed}"` };
    }
    let sum = 0;
    for (let i = params.fromIndex; i <= params.toIndex; i++) sum += params.frequencies[i];
    return verifyByRecomputation((answerKey as { kind: "decimal"; expected: number }).expected, sum, 0.01, "grouped-stats.histogram-read.v1");
  },

  buildPromptDa(params) {
    const tableText = params.boundaries.slice(0, -1).map((b, i) => `[${b};${params.boundaries[i + 1]}[: ${params.frequencies[i]}%`).join(", ");
    if (params.askFor === "hoejeste-interval") {
      return `Et histogram viser intervalfrekvenserne: ${tableText}. Hvilket interval har den højeste blok (den største frekvens)? (svar som "a-b")`;
    }
    const rangeText = params.fromIndex === params.toIndex ? `intervallet [${params.boundaries[params.fromIndex]};${params.boundaries[params.fromIndex + 1]}[` : `intervallerne fra [${params.boundaries[params.fromIndex]};${params.boundaries[params.fromIndex + 1]}[ til [${params.boundaries[params.toIndex]};${params.boundaries[params.toIndex + 1]}[`;
    return `Et histogram viser intervalfrekvenserne: ${tableText}. Hvor stor en samlet andel (i procent) ligger i ${rangeText}?`;
  },

  buildAnswerKey(params): AnswerField {
    if (params.askFor === "hoejeste-interval") {
      let maxIndex = 0;
      for (let i = 1; i < params.frequencies.length; i++) if (params.frequencies[i] > params.frequencies[maxIndex]) maxIndex = i;
      return { kind: "categorical", accepted: [`${params.boundaries[maxIndex]}-${params.boundaries[maxIndex + 1]}`], caseInsensitive: true };
    }
    let sum = 0;
    for (let i = params.fromIndex; i <= params.toIndex; i++) sum += params.frequencies[i];
    return { kind: "decimal", expected: sum, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "hoejeste-interval") {
      let maxIndex = 0;
      for (let i = 1; i < params.frequencies.length; i++) if (params.frequencies[i] > params.frequencies[maxIndex]) maxIndex = i;
      return `Den højeste blok har frekvensen ${params.frequencies[maxIndex]}%, i intervallet [${params.boundaries[maxIndex]};${params.boundaries[maxIndex + 1]}[.`;
    }
    const relevant = params.frequencies.slice(params.fromIndex, params.toIndex + 1);
    const sum = relevant.reduce((s, v) => s + v, 0);
    return `Vi lægger de relevante intervallers frekvenser sammen: ${relevant.join("+")}% = ${sum}%.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "hoejeste-interval") return ["Sammenlign samtlige blokkes højder (frekvenser), og find den største."];
    return ["Læg de relevante intervallers frekvenser sammen."];
  },

  boundaryParams() {
    return [
      { boundaries: [0, 10, 20, 30, 40], frequencies: [10, 40, 30, 20], fromIndex: 1, toIndex: 1, askFor: "hoejeste-interval" }, // manuscript 20-08: [10;20[ er højest
      { boundaries: [0, 10, 20, 30, 40], frequencies: [10, 40, 30, 20], fromIndex: 0, toIndex: 1, askFor: "sum-af-intervaller" }, // manuscript: de to første = 50%
      { boundaries: [0, 10, 20, 30, 40], frequencies: [10, 40, 30, 20], fromIndex: 2, toIndex: 3, askFor: "sum-af-intervaller" }, // manuscript: de to sidste = 50%
    ];
  },
};
