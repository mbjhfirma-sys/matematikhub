import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField, OrderedListField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * statistics-boxplot.construct.v1 — HF-MAT-C-19-18 ("Tegning af
 * boksplot"). Phase 2 §3's genuine chart CONSTRUCTION, as opposed to
 * 19-19's reading/interpretation: the student is handed an already-
 * labeled "udvidet kvartilsæt" (min, Q1, median, Q3, max — exactly how
 * the manuscript itself presents it: "Tre er mindsteværdien, fem er
 * nedre kvartil...") and must place all five landmarks at their correct
 * position on a shared number line by dragging or keyboard-nudging real
 * JSXGraph points (`GeneratedBoxplotConstructionExercise.tsx`), not by
 * typing five numbers into a form.
 *
 * The answer key is the five landmarks themselves, in that fixed order
 * — there is no separate derivation formula here (unlike
 * read-and-interpret's kvartilbredde/variationsbredde), so
 * `referenceCheck` exists to catch a generator/key-building bug
 * (non-increasing values, or a key that doesn't match the given
 * params), not to recompute an independent formula.
 */

export type BoxplotConstructParams = { min: number; q1: number; median: number; q3: number; max: number };

function buildCandidate(rng: Rng): BoxplotConstructParams {
  const min = randInt(rng, 0, 20);
  const q1 = min + randInt(rng, 2, 8);
  const median = q1 + randInt(rng, 1, 8);
  const q3 = median + randInt(rng, 1, 8);
  const max = q3 + randInt(rng, 2, 8);
  return { min, q1, median, q3, max };
}

function validateParams(params: BoxplotConstructParams): string[] {
  const issues: string[] = [];
  if (!(params.min < params.q1 && params.q1 < params.median && params.median < params.q3 && params.q3 < params.max)) {
    issues.push("the five summary values must be strictly increasing (min < Q1 < median < Q3 < max)");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const statisticsBoxplotConstructFamily: ExerciseFamilyDefinition<BoxplotConstructParams, OrderedListField> = {
  familyId: "statistics-boxplot.construct.v1",
  generatorVersion: "statistics-boxplot-construct-v1",
  supportedLessonCodes: ["HF-MAT-C-19-18"],
  requiredConcepts: ["konstruktion-af-boksplot", "fem-statistiske-vaerdier-korrekt-placeret"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): BoxplotConstructParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-boxplot.construct.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const values = answerKey.expected.map((f) => (f as DecimalField).expected);
    const [min, q1, median, q3, max] = values;
    if (!(min < q1 && q1 < median && median < q3 && q3 < max)) {
      return { ok: false, detail: `statistics-boxplot.construct.v1: answer key values are not strictly increasing: ${values.join(", ")}` };
    }
    const matchesParams = min === params.min && q1 === params.q1 && median === params.median && q3 === params.q3 && max === params.max;
    if (!matchesParams) {
      return { ok: false, detail: `statistics-boxplot.construct.v1: answer key ${values.join(",")} does not match the given params ${JSON.stringify(params)}` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `Her er et udvidet kvartilsæt for rejsetider (minutter): minimum ${params.min}, nedre kvartil ${params.q1}, median ${params.median}, øvre kvartil ${params.q3}, maksimum ${params.max}. Tegn boksplottet ved at placere de fem punkter korrekt på talaksen.`;
  },

  buildAnswerKey(params): OrderedListField {
    const field = (value: number): DecimalField => ({ kind: "decimal", expected: value, decimalPlaces: 0, absoluteTolerance: 0 });
    return { kind: "ordered_list", expected: [field(params.min), field(params.q1), field(params.median), field(params.q3), field(params.max)] };
  },

  buildExplanationDa(params) {
    return `Boksen går fra nedre kvartil (${params.q1}) til øvre kvartil (${params.q3}), med medianlinjen inde i boksen ved ${params.median}. Linjestykkerne (haler) går fra boksen ud til minimum (${params.min}) og maksimum (${params.max}).`;
  },

  buildHintsDa() {
    return ["Start med boksens to kanter: nedre kvartil og øvre kvartil. Medianen ligger altid INDE i boksen, aldrig udenfor. Haler forbinder boksen med minimum og maksimum."];
  },

  boundaryParams() {
    return [
      { min: 3, q1: 5, median: 8, q3: 11, max: 17 }, // manuscript's own worked example
      { min: 2, q1: 4, median: 5, q3: 6, max: 10 }, // manuscript's own "prøv selv" example
    ];
  },
};
