import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * methods.instruction-verb-classification.v1 — HF-MAT-C-23-14 ("Forståelse
 * af matematiske opgaveformuleringer"): the manuscript's own point is that
 * the SAME f(x) fact can require entirely different documentation
 * depending on the instruction verb used (beregn/aflæs/forklar/begrund/
 * undersøg/udled/bevis). This family varies the linear function AND the
 * verb, and asks which documentation TYPE the verb requires — never the
 * numeric f(x) value itself, which is beside the point here.
 */

type VerbCase = { verbDa: string; categoryDa: string };

const VERB_CASES: readonly VerbCase[] = [
  { verbDa: "Beregn f(x)", categoryDa: "beregning" },
  { verbDa: "Aflæs f(x) på grafen", categoryDa: "aflæsning" },
  { verbDa: "Forklar betydningen af hældningskoefficienten", categoryDa: "forklaring" },
  { verbDa: "Begrund, at funktionen er voksende", categoryDa: "begrundelse" },
  { verbDa: "Undersøg, om en given funktionsværdi er over et bestemt tal", categoryDa: "undersøgelse" },
  { verbDa: "Udled topunktsformlen", categoryDa: "bevis/udledning" },
  { verbDa: "Bevis, at summen af to lige tal er lige", categoryDa: "bevis/udledning" },
];

const CATEGORY_EXPLANATION_DA: Record<string, string> = {
  beregning: "kræver en egentlig beregning: indsæt værdien i forskriften og udregn resultatet",
  aflæsning: "kræver en grafisk aflæsning: brug den tegnede graf, ikke en beregning",
  forklaring: "kræver en forklaring i ord af, hvad et tal eller symbol betyder i sammenhængen",
  begrundelse: "kræver en begrundelse: en henvisning til en regel eller egenskab, der underbygger udsagnet",
  undersøgelse: "kræver, at man vælger og udfører en metode og derefter begrunder, om påstanden holder",
  "bevis/udledning": "kræver generelle, logiske trin, der viser sammenhængen for alle tilfælde — ikke blot ét taleksempel",
};

export type InstructionVerbParams = { a: number; b: number; verbDa: string; categoryDa: string };

function validateParams(params: InstructionVerbParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.a) || params.a === 0) issues.push("a must be a non-zero integer");
  if (!Number.isInteger(params.b)) issues.push("b must be an integer");
  if (!(params.verbDa.length > 0)) issues.push("verbDa must be non-empty");
  if (!(params.categoryDa in CATEGORY_EXPLANATION_DA)) issues.push("categoryDa must be a known category");
  return issues;
}

function buildCandidate(rng: Rng): InstructionVerbParams {
  const a = pick(rng, [2, 3, -2, 4, -3]);
  const b = pick(rng, [1, 2, 3, -1, -2, 5]);
  const verbCase = pick(rng, VERB_CASES);
  return { a, b, verbDa: verbCase.verbDa, categoryDa: verbCase.categoryDa };
}

const MAX_GENERATION_ATTEMPTS = 20;

/** Independent re-derivation of the required category — grouped by a
 * DIFFERENT split (surface word family) than `VERB_CASES`'s own direct
 * per-case mapping, so this doesn't just echo `buildAnswerKey`. */
function categoryViaWordFamily(verbDa: string): string {
  const v = verbDa.toLowerCase();
  if (v.startsWith("beregn")) return "beregning";
  if (v.startsWith("aflæs")) return "aflæsning";
  if (v.startsWith("forklar")) return "forklaring";
  if (v.startsWith("begrund")) return "begrundelse";
  if (v.startsWith("undersøg")) return "undersøgelse";
  if (v.startsWith("udled") || v.startsWith("bevis")) return "bevis/udledning";
  throw new Error(`categoryViaWordFamily: no mapping for verb "${verbDa}"`);
}

export const methodsInstructionVerbClassificationFamily: ExerciseFamilyDefinition<InstructionVerbParams, CategoricalField> = {
  familyId: "methods.instruction-verb-classification.v1",
  generatorVersion: "methods-instruction-verb-classification-v1",
  supportedLessonCodes: ["HF-MAT-C-23-14"],
  requiredConcepts: ["handlingsord-i-opgaveformuleringer", "dokumentationstype-efter-handlingsord"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InstructionVerbParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("methods.instruction-verb-classification.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = categoryViaWordFamily(params.verbDa);
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `instruction-verb-classification: "${params.verbDa}" independently maps to "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    const bTerm = params.b >= 0 ? `+ ${params.b}` : `− ${Math.abs(params.b)}`;
    return `Funktionen er f(x) = ${params.a}x ${bTerm}. Opgaven lyder: "${params.verbDa}". Hvilken type dokumentation kræver denne opgaveformulering — beregning, aflæsning, forklaring, begrundelse, undersøgelse, eller bevis/udledning?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [params.categoryDa], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    return `Ordet i opgaven afgør dokumentationen: "${params.verbDa}" ${CATEGORY_EXPLANATION_DA[params.categoryDa]}. Derfor er den krævede dokumentationstype her "${params.categoryDa}".`;
  },

  buildHintsDa() {
    return [
      "Beregn → en udregning. Aflæs → en graf, ikke en udregning. Forklar/begrund → ord og en regel. Undersøg → vælg og udfør en metode. Udled/bevis → generelle, logiske trin for alle tilfælde.",
    ];
  },

  boundaryParams() {
    return VERB_CASES.map((v) => ({ a: 2, b: 3, verbDa: v.verbDa, categoryDa: v.categoryDa }));
  },
};
