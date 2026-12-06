import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * statistics-boxplot.read-and-interpret.v1 — HF-MAT-C-19-19
 * ("Aflæsning og fortolkning af boksplot"). The platform has no
 * rendered box-plot widget (a genuine, noted gap — see this family's
 * own lesson-context and the chapter's ledger entry), so a box plot's
 * five values are presented as TEXT exactly as if just read off a
 * figure ("Et boksplot viser..."), matching the manuscript's own
 * reading/interpreting skill without needing new rendering
 * infrastructure. Three templates: compute kvartilbredde, compute
 * variationsbredde, or evaluate the manuscript's own named TRUE claim
 * ("mindst halvdelen af observationerne ligger på eller under
 * medianen") — always true by the very definition of a median,
 * regardless of the concrete numbers, which is itself the lesson's own
 * point about what a boxplot does and doesn't let you conclude.
 */

const ASK_FOR_VALUES = ["kvartilbredde", "variationsbredde", "mindst-halvdelen-paastand"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type BoxplotReadParams = { min: number; q1: number; median: number; q3: number; max: number; askFor: AskFor };

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): BoxplotReadParams {
  const min = randInt(rng, 0, 20);
  const q1 = min + randInt(rng, 2, 8);
  const median = q1 + randInt(rng, 1, 8);
  const q3 = median + randInt(rng, 1, 8);
  const max = q3 + randInt(rng, 2, 8);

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
  return { min, q1, median, q3, max, askFor };
}

function validateParams(params: BoxplotReadParams): string[] {
  const issues: string[] = [];
  if (!(params.min < params.q1 && params.q1 < params.median && params.median < params.q3 && params.q3 < params.max)) {
    issues.push("the five summary values must be strictly increasing (min < Q1 < median < Q3 < max)");
  }
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-19-19": { kvartilbredde: 2, variationsbredde: 2, "mindst-halvdelen-paastand": 2 },
};

const MAX_GENERATION_ATTEMPTS = 20;

export const statisticsBoxplotReadAndInterpretFamily: ExerciseFamilyDefinition<BoxplotReadParams, AnswerField> = {
  familyId: "statistics-boxplot.read-and-interpret.v1",
  generatorVersion: "statistics-boxplot-read-and-interpret-v1",
  supportedLessonCodes: ["HF-MAT-C-19-19"],
  requiredConcepts: ["aflaesning-af-boksplot", "fortolkning-af-median-og-kvartiler"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  generateParams(rng: Rng, context: ExerciseLessonContext): BoxplotReadParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-boxplot.read-and-interpret.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.askFor === "mindst-halvdelen-paastand") {
      const claimed = (answerKey as { kind: "categorical"; accepted: string[] }).accepted[0];
      return claimed === "sand" ? { ok: true } : { ok: false, detail: `boxplot-read: this claim is true by the very definition of a median, but the answer key claims "${claimed}"` };
    }
    const expected = params.askFor === "kvartilbredde" ? params.q3 - params.q1 : params.max - params.min;
    return verifyByRecomputation((answerKey as { kind: "decimal"; expected: number }).expected, expected, 0.01, "statistics-boxplot.read-and-interpret.v1");
  },

  buildPromptDa(params) {
    const summary = `min=${params.min}, Q1=${params.q1}, median=${params.median}, Q3=${params.q3}, max=${params.max}`;
    if (params.askFor === "kvartilbredde") return `Et boksplot viser følgende: ${summary}. Find kvartilbredden (KB = Q3 − Q1).`;
    if (params.askFor === "variationsbredde") return `Et boksplot viser følgende: ${summary}. Find variationsbredden (VB = max − min).`;
    return `Et boksplot viser følgende: ${summary}. Er påstanden "mindst halvdelen af observationerne ligger på eller under medianen" sand eller falsk? (sand/falsk)`;
  },

  buildAnswerKey(params): AnswerField {
    if (params.askFor === "mindst-halvdelen-paastand") return { kind: "categorical", accepted: ["sand"], caseInsensitive: true };
    const raw = params.askFor === "kvartilbredde" ? params.q3 - params.q1 : params.max - params.min;
    return { kind: "decimal", expected: raw, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "kvartilbredde") return `KB = Q3 − Q1 = ${params.q3} − ${params.q1} = ${params.q3 - params.q1}.`;
    if (params.askFor === "variationsbredde") return `VB = max − min = ${params.max} − ${params.min} = ${params.max - params.min}.`;
    return `Påstanden er SAND, uanset de konkrete tal — det følger direkte af selve definitionen af medianen: mindst halvdelen af observationerne ligger på eller under medianen (her ${params.median}), og mindst halvdelen ligger på eller over den. Det betyder ikke nødvendigvis, at PRÆCIS halvdelen ligger strengt under, hvis flere observationer har netop medianens værdi.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "kvartilbredde") return ["Kvartilbredden er længden af selve boksen: Q3 minus Q1."];
    if (params.askFor === "variationsbredde") return ["Variationsbredden er hele spændet: max minus min."];
    return ["Overvej, hvad medianen i sig selv GARANTERER om den sorterede rækkes to halvdele, uanset de konkrete tal."];
  },

  boundaryParams() {
    return [
      { min: 2, q1: 4, median: 6, q3: 9, max: 14, askFor: "kvartilbredde" }, // manuscript 19-17/19-18: KB=5
      { min: 2, q1: 4, median: 6, q3: 9, max: 14, askFor: "variationsbredde" }, // manuscript: VB=12
      { min: 35, q1: 38, median: 40, q3: 42, max: 45, askFor: "mindst-halvdelen-paastand" }, // manuscript 19-19's own shoe-size example
    ];
  },
};
