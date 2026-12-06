import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * statistics-boxplot.compare-two.v1 — HF-MAT-C-19-20 ("Sammenligning
 * af to boksplot"). Two independently generated five-number summaries
 * (same "text instead of a rendered figure" approach as
 * `statistics-boxplot.read-and-interpret.v1` — see that family's own
 * comment on the missing box-plot widget). Three templates: the median
 * difference, which dataset has the larger kvartilbredde, or which has
 * the larger variationsbredde — generated independently of each other
 * on purpose, matching the manuscript's own named point that the two
 * spread measures can disagree (class B had the smaller kvartilbredde
 * but the LARGER variationsbredde).
 */

type FiveNumberSummary = { min: number; q1: number; median: number; q3: number; max: number };
const ASK_FOR_VALUES = ["median-forskel", "stoerst-kvartilbredde", "stoerst-variationsbredde"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type BoxplotCompareParams = { a: FiveNumberSummary; b: FiveNumberSummary; askFor: AskFor };

function buildSummary(rng: Rng): FiveNumberSummary {
  const min = randInt(rng, 0, 15);
  const q1 = min + randInt(rng, 2, 10);
  const median = q1 + randInt(rng, 1, 10);
  const q3 = median + randInt(rng, 1, 10);
  const max = q3 + randInt(rng, 2, 10);
  return { min, q1, median, q3, max };
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): BoxplotCompareParams {
  const a = buildSummary(rng);
  const b = buildSummary(rng);

  const weighted = ASK_FOR_VALUES.filter((v) => (askForWeights[v] ?? 1) > 0);
  const totalWeight = weighted.reduce((sum, v) => sum + (askForWeights[v] ?? 1), 0);
  let r = rng() * totalWeight;
  let askFor: AskFor = weighted[0];
  for (const v of weighted) {
    r -= askForWeights[v] ?? 1;
    if (r <= 0) {
      askFor = v;
      break;
    }
  }
  return { a, b, askFor };
}

function validateParams(params: BoxplotCompareParams): string[] {
  const issues: string[] = [];
  for (const [label, s] of [
    ["a", params.a],
    ["b", params.b],
  ] as const) {
    if (!(s.min < s.q1 && s.q1 < s.median && s.median < s.q3 && s.q3 < s.max)) issues.push(`summary ${label} must be strictly increasing (min < Q1 < median < Q3 < max)`);
  }
  if (params.askFor === "stoerst-kvartilbredde" && Math.abs(params.a.q3 - params.a.q1 - (params.b.q3 - params.b.q1)) < 1) {
    issues.push("the two kvartilbredde values are too close to be an unambiguous comparison");
  }
  if (params.askFor === "stoerst-variationsbredde" && Math.abs(params.a.max - params.a.min - (params.b.max - params.b.min)) < 1) {
    issues.push("the two variationsbredde values are too close to be an unambiguous comparison");
  }
  if (params.askFor === "median-forskel" && params.a.median === params.b.median) {
    issues.push("the two medians must differ for a meaningful comparison");
  }
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-19-20": { "median-forskel": 2, "stoerst-kvartilbredde": 2, "stoerst-variationsbredde": 2 },
};

const MAX_GENERATION_ATTEMPTS = 30;

export const statisticsBoxplotCompareTwoFamily: ExerciseFamilyDefinition<BoxplotCompareParams, AnswerField> = {
  familyId: "statistics-boxplot.compare-two.v1",
  generatorVersion: "statistics-boxplot-compare-two-v1",
  supportedLessonCodes: ["HF-MAT-C-19-20"],
  requiredConcepts: ["sammenligning-af-boksplot", "median-kvartilbredde-og-variationsbredde-kan-afvige"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  generateParams(rng: Rng, context: ExerciseLessonContext): BoxplotCompareParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-boxplot.compare-two.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.askFor === "median-forskel") {
      const expected = params.b.median - params.a.median;
      return verifyByRecomputation((answerKey as { kind: "decimal"; expected: number }).expected, expected, 0.01, "statistics-boxplot.compare-two.v1");
    }
    const claimed = (answerKey as { kind: "categorical"; accepted: string[] }).accepted[0];
    const expected =
      params.askFor === "stoerst-kvartilbredde" ? (params.a.q3 - params.a.q1 > params.b.q3 - params.b.q1 ? "A" : "B") : params.a.max - params.a.min > params.b.max - params.b.min ? "A" : "B";
    return claimed === expected ? { ok: true } : { ok: false, detail: `boxplot-compare: independently recomputed "${expected}", but the answer key claims "${claimed}"` };
  },

  buildPromptDa(params) {
    const describeSummary = (s: FiveNumberSummary) => `min=${s.min}, Q1=${s.q1}, median=${s.median}, Q3=${s.q3}, max=${s.max}`;
    const intro = `To boksplot viser rejsetider (minutter) for to klasser. Klasse A: ${describeSummary(params.a)}. Klasse B: ${describeSummary(params.b)}.`;
    if (params.askFor === "median-forskel") return `${intro} Hvor mange minutter større er klasse B's median end klasse A's? (angiv med fortegn, hvis B er mindre)`;
    if (params.askFor === "stoerst-kvartilbredde") return `${intro} Hvilken klasse har den største kvartilbredde — A eller B?`;
    return `${intro} Hvilken klasse har den største variationsbredde — A eller B?`;
  },

  buildAnswerKey(params): AnswerField {
    if (params.askFor === "median-forskel") return { kind: "decimal", expected: params.b.median - params.a.median, decimalPlaces: 0, absoluteTolerance: 0 };
    if (params.askFor === "stoerst-kvartilbredde") return { kind: "categorical", accepted: [params.a.q3 - params.a.q1 > params.b.q3 - params.b.q1 ? "A" : "B"], caseInsensitive: true };
    return { kind: "categorical", accepted: [params.a.max - params.a.min > params.b.max - params.b.min ? "A" : "B"], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    if (params.askFor === "median-forskel") {
      const diff = params.b.median - params.a.median;
      return `Klasse A's median er ${params.a.median}, klasse B's er ${params.b.median}. Forskel = ${params.b.median} − ${params.a.median} = ${diff > 0 ? "+" : ""}${diff}.`;
    }
    if (params.askFor === "stoerst-kvartilbredde") {
      const kbA = params.a.q3 - params.a.q1;
      const kbB = params.b.q3 - params.b.q1;
      return `Kvartilbredde A = ${params.a.q3} − ${params.a.q1} = ${kbA}. Kvartilbredde B = ${params.b.q3} − ${params.b.q1} = ${kbB}. ${kbA > kbB ? "A" : "B"} har den største kvartilbredde.`;
    }
    const vbA = params.a.max - params.a.min;
    const vbB = params.b.max - params.b.min;
    return `Variationsbredde A = ${params.a.max} − ${params.a.min} = ${vbA}. Variationsbredde B = ${params.b.max} − ${params.b.min} = ${vbB}. ${vbA > vbB ? "A" : "B"} har den største variationsbredde. (Bemærk: den klasse med størst kvartilbredde har ikke nødvendigvis også størst variationsbredde.)`;
  },

  buildHintsDa(params) {
    if (params.askFor === "median-forskel") return ["Træk den ene klasses median fra den andens — husk fortegnet, hvis forskellen er negativ."];
    if (params.askFor === "stoerst-kvartilbredde") return ["Kvartilbredden er Q3 minus Q1 for hver klasse for sig."];
    return ["Variationsbredden er max minus min for hver klasse for sig — husk, at den kan afvige fra kvartilbredden."];
  },

  boundaryParams() {
    return [
      { a: { min: 5, q1: 10, median: 15, q3: 20, max: 30 }, b: { min: 8, q1: 18, median: 20, q3: 22, max: 35 }, askFor: "median-forskel" }, // manuscript: +5
      { a: { min: 5, q1: 10, median: 15, q3: 20, max: 30 }, b: { min: 8, q1: 18, median: 20, q3: 22, max: 35 }, askFor: "stoerst-kvartilbredde" }, // manuscript: A (KB=10 vs 4)
      { a: { min: 5, q1: 10, median: 15, q3: 20, max: 30 }, b: { min: 8, q1: 18, median: 20, q3: 22, max: 35 }, askFor: "stoerst-variationsbredde" }, // manuscript: B (VB=27 vs 25) — the named disagreement case
    ];
  },
};
