import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-14 ("Forståelse af matematiske opgaveformuleringer",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_14: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne forstå forskellen mellem instruktioner som beregn, bestem, aflæs, forklar, begrund, undersøg, udled og bevis. Eleven skal forstå, at forskellige formuleringer stiller forskellige krav til dokumentation og matematisk argumentation.",
  definitions: [
      "beregn: kræver en beregning med indsættelse og udregning",
      "aflæs: kræver en grafisk aflæsning fra en graf, ikke en beregning",
      "forklar: kræver en begrundet forklaring af et symbols eller tals betydning, ikke blot et tal",
      "begrund: kræver en henvisning til en regel eller egenskab, der underbygger et udsagn",
      "udled / bevis: kræver generelle, logiske trin, der viser en sammenhæng for alle tilfælde — ikke kun ét taleksempel",
      "undersøg: kræver at man vælger en metode, udfører den, og begrunder om en påstand holder",
    ],
  conceptsIntroduced: [
      "det samme facit kan kræve helt forskellig dokumentation afhængig af handlingsordet i opgaven — 'beregn f(4)' og 'aflæs f(4) på grafen' giver samme svar, men forskellig metode",
      "'bestem' angiver ofte kun, hvad man skal finde, uden at fastlægge metoden, medmindre der tilføjes 'ved beregning' eller 'ved aflæsning'",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "genkende hvilken type dokumentation (beregning, aflæsning, forklaring, begrundelse, bevis/udledning eller undersøgelse) et givet handlingsord i en opgave kræver",
    ],
  workedExamples: [
      "f(x)=2x+3: 'Beregn f(4)' → beregning, giver 11. 'Aflæs f(4) på grafen' → grafisk aflæsning, samme svar 11. 'Forklar betydningen af tallet 2' → forklaring af hældningskoefficienten. 'Bevis topunktsformlen' → generel udledning, ikke et taleksempel",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-10 (lineære funktioner)",
      "HF-MAT-C-23-05 (hvad er et matematisk bevis)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "afgøre hvilken type dokumentation et handlingsord i en opgave kræver (beregning, aflæsning, forklaring, begrundelse, bevis/udledning eller undersøgelse)",
    ],
  compatibleFamilyIds: [
      "methods.instruction-verb-classification.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_14);

export default context_hf_mat_c_23_14;
