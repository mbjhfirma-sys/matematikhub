import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * statistics-bar-chart.read.v1 — HF-MAT-C-19-06 ("Søjlediagram"). Phase
 * 2 §4's first new discrete-bar-chart family, now that
 * `StatisticalChartBoard`'s `"bar"` kind exists: this lesson's context
 * file previously named the missing widget as the explicit reason it
 * was content-only ("platformen has no bar-chart rendering widget") —
 * that gap is closed, so the actual manuscript skill (read a bar's
 * height, find the typetal, compute a "mindst/højst X" andel) is now
 * assessed for real against a rendered chart, the chart's own sole data
 * source — never repeated as text in the prompt.
 *
 * Fixed scenario (antal cykler i husstande, 4 kategorier 0-3), matching
 * every other Phase 2 family's "one consistent narrative, vary the
 * numbers" convention (boxplot/histogram/sumkurve all keep "rejsetider
 * i minutter" fixed too).
 */

const ASK_FOR_VALUES = ["laes-hyppighed", "find-typetal", "andel-mindst", "andel-hoejst"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type BarChartReadParams = {
  categories: number[];
  heights: number[];
  askFor: AskFor;
  targetCategory?: number;
  thresholdCategory?: number;
};

const CATEGORIES = [0, 1, 2, 3];

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): BarChartReadParams {
  const heights = CATEGORIES.map(() => randInt(rng, 2, 15));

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

  if (askFor === "laes-hyppighed") {
    return { categories: CATEGORIES, heights, askFor, targetCategory: pick(rng, CATEGORIES) };
  }
  if (askFor === "find-typetal") {
    return { categories: CATEGORIES, heights, askFor };
  }
  // andel-mindst / andel-hoejst both need a threshold strictly inside the
  // category range so the question is never trivially "all" or "none".
  return { categories: CATEGORIES, heights, askFor, thresholdCategory: pick(rng, CATEGORIES.slice(1, -1)) };
}

function validateParams(params: BarChartReadParams): string[] {
  const issues: string[] = [];
  if (params.categories.length !== params.heights.length) issues.push("categories and heights must have the same length");
  if (new Set(params.categories).size !== params.categories.length) issues.push("categories must be distinct");
  if (params.heights.some((h) => h <= 0)) issues.push("every height must be positive");
  if (params.askFor === "find-typetal") {
    const maxHeight = Math.max(...params.heights);
    if (params.heights.filter((h) => h === maxHeight).length !== 1) issues.push("find-typetal requires a unique maximum height (no tie)");
  }
  if (params.askFor === "laes-hyppighed" && !params.categories.includes(params.targetCategory as number)) {
    issues.push("targetCategory must be one of the chart's own categories");
  }
  if ((params.askFor === "andel-mindst" || params.askFor === "andel-hoejst") && !params.categories.includes(params.thresholdCategory as number)) {
    issues.push("thresholdCategory must be one of the chart's own categories");
  }
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-19-06": { "laes-hyppighed": 2, "find-typetal": 1, "andel-mindst": 2, "andel-hoejst": 2 },
};

const MAX_GENERATION_ATTEMPTS = 30;

export const statisticsBarChartReadFamily: ExerciseFamilyDefinition<BarChartReadParams, DecimalField> = {
  familyId: "statistics-bar-chart.read.v1",
  generatorVersion: "statistics-bar-chart-read-v1",
  supportedLessonCodes: ["HF-MAT-C-19-06"],
  requiredConcepts: ["aflaesning-af-soejlediagram", "typetal", "hyppighed-og-frekvens-fra-soejler"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): BarChartReadParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-bar-chart.read.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const total = params.heights.reduce((a, b) => a + b, 0);
    let expected: number;
    if (params.askFor === "laes-hyppighed") {
      expected = params.heights[params.categories.indexOf(params.targetCategory as number)];
    } else if (params.askFor === "find-typetal") {
      const maxHeight = Math.max(...params.heights);
      expected = params.categories[params.heights.indexOf(maxHeight)];
    } else if (params.askFor === "andel-mindst") {
      const sum = params.categories.reduce((s, c, idx) => (c >= (params.thresholdCategory as number) ? s + params.heights[idx] : s), 0);
      expected = (sum / total) * 100;
    } else {
      const sum = params.categories.reduce((s, c, idx) => (c <= (params.thresholdCategory as number) ? s + params.heights[idx] : s), 0);
      expected = (sum / total) * 100;
    }
    return verifyByRecomputation((answerKey as DecimalField).expected, expected, params.askFor === "find-typetal" || params.askFor === "laes-hyppighed" ? 0.01 : 0.15, "statistics-bar-chart.read.v1");
  },

  buildPromptDa(params) {
    const intro = "Et søjlediagram viser antal cykler i et antal husstande.";
    if (params.askFor === "laes-hyppighed") return `${intro} Hvor mange husstande har ${params.targetCategory} cykler?`;
    if (params.askFor === "find-typetal") return `${intro} Hvilken observationsværdi (antal cykler) er typetallet — altså forekommer flest gange?`;
    if (params.askFor === "andel-mindst") return `${intro} Hvor stor en andel (i procent) af husstandene har mindst ${params.thresholdCategory} cykler? (afrund til 1 decimal)`;
    return `${intro} Hvor stor en andel (i procent) af husstandene har højst ${params.thresholdCategory} cykler? (afrund til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    const total = params.heights.reduce((a, b) => a + b, 0);
    if (params.askFor === "laes-hyppighed") {
      return { kind: "decimal", expected: params.heights[params.categories.indexOf(params.targetCategory as number)], decimalPlaces: 0, absoluteTolerance: 0 };
    }
    if (params.askFor === "find-typetal") {
      const maxHeight = Math.max(...params.heights);
      return { kind: "decimal", expected: params.categories[params.heights.indexOf(maxHeight)], decimalPlaces: 0, absoluteTolerance: 0 };
    }
    const sum =
      params.askFor === "andel-mindst"
        ? params.categories.reduce((s, c, idx) => (c >= (params.thresholdCategory as number) ? s + params.heights[idx] : s), 0)
        : params.categories.reduce((s, c, idx) => (c <= (params.thresholdCategory as number) ? s + params.heights[idx] : s), 0);
    const raw = (sum / total) * 100;
    return { kind: "decimal", expected: Math.round(raw * 10) / 10, decimalPlaces: 1, absoluteTolerance: 0.15 };
  },

  buildExplanationDa(params) {
    const total = params.heights.reduce((a, b) => a + b, 0);
    if (params.askFor === "laes-hyppighed") {
      return `Søjlen ved ${params.targetCategory} cykler har højden ${params.heights[params.categories.indexOf(params.targetCategory as number)]}.`;
    }
    if (params.askFor === "find-typetal") {
      const maxHeight = Math.max(...params.heights);
      return `Den højeste søjle er ved ${params.categories[params.heights.indexOf(maxHeight)]} cykler (højde ${maxHeight}) — det er typetallet, ikke det samme som at sige, at værdien selv er størst.`;
    }
    const direction = params.askFor === "andel-mindst" ? "mindst" : "højst";
    const sum =
      params.askFor === "andel-mindst"
        ? params.categories.reduce((s, c, idx) => (c >= (params.thresholdCategory as number) ? s + params.heights[idx] : s), 0)
        : params.categories.reduce((s, c, idx) => (c <= (params.thresholdCategory as number) ? s + params.heights[idx] : s), 0);
    const percent = (Math.round((sum / total) * 1000) / 10).toFixed(1).replace(".", ",");
    return `${direction === "mindst" ? "Mindst" : "Højst"} ${params.thresholdCategory} cykler: læg de relevante søjlers højder sammen (${sum} ud af ${total} husstande) og omregn til procent: ${percent}%.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "laes-hyppighed") return ["Følg toppen af den rigtige søjle vandret ind til den lodrette akse."];
    if (params.askFor === "find-typetal") return ["Find den HØJESTE søjle. Typetallet er den observationsværdi, den søjle står ved — ikke selve søjlens højde."];
    return ["Læg de relevante søjlers højder sammen, og divider med det samlede antal husstande for at få procenten."];
  },

  boundaryParams() {
    return [
      { categories: [0, 1, 2, 3], heights: [4, 8, 6, 2], askFor: "laes-hyppighed", targetCategory: 1 }, // manuscript's own worked example
      { categories: [0, 1, 2, 3], heights: [4, 8, 6, 2], askFor: "andel-mindst", thresholdCategory: 2 }, // manuscript: 40%
      { categories: [0, 1, 2, 3], heights: [4, 8, 6, 2], askFor: "andel-hoejst", thresholdCategory: 1 }, // manuscript's "prøv selv": 60%
      { categories: [0, 1, 2, 3], heights: [4, 8, 6, 2], askFor: "find-typetal" }, // manuscript: 1 cycle
    ];
  },
};
