import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-03-06 ("Potensligninger",
 * chapter "Potenser og rødder") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_03_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-03-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse simple ligninger, hvor den ubekendte er opløftet i en potens. Eleven skal kunne isolere potensen og anvende den relevante rod. Eleven skal forstå, at ligningen x^2=25 har to reelle løsninger, mens en fysisk længde normalt kun kan være positiv.",
  definitions: [
      "en potensligning løses ved først at isolere potensen (fx x^2 eller x^3) og derefter tage den passende rod på begge sider",
    ],
  conceptsIntroduced: [
      "en ligning x^2=k (k>0) har to reelle løsninger: x=√k og x=−√k, skrevet kort som x=±√k",
      "en ligning x^3=k har kun én reel løsning, uanset fortegnet på k",
      "en ligning x^2=k med k<0 har ingen reel løsning",
      "hvilken løsning der giver fysisk mening (fx en sidelængde skal være positiv) er en vurdering af situationen, ikke en ændring af ligningens matematiske løsninger",
    ],
  formulasTaught: [],
  notationTaught: [
      "± (plus-minus-tegn) for at angive begge løsninger af x^2=k",
    ],
  calculationMethodsTaught: [
      "isolere potensen ved at flytte konstante led og koefficienter om, ligesom ved en almindelig ligning",
      "tage den passende rod (kvadratrod, kubikrod, osv.) på begge sider af ligningen",
      "undersøge hvor mange reelle løsninger ligningen har, og vælge den løsning der giver mening i en given sammenhæng",
    ],
  workedExamples: [
      "x^2=25 → x=5 eller x=−5",
      "2x^2+3=35 → x^2=16 → x=4 eller x=−4",
      "x^3=−8 → x=−2 (kun én reel løsning)",
      "x^2=−8 har ingen reel løsning",
    ],
  prerequisiteConcepts: [
      "kvadratrødder (HF-MAT-C-03-04)",
      "kubikrødder og n'te rødder (HF-MAT-C-03-05)",
      "løsning af lineære ligninger (HF-MAT-C-05-06)",
    ],
  excludedConcepts: [
      "videnskabelig notation — næste lektion (HF-MAT-C-03-07)",
    ],
  expectedAbilities: [
      "isolere en potens i en ligning",
      "løse ligningen ved at tage den passende rod",
      "afgøre hvor mange reelle løsninger en potensligning har, og hvilken der giver fysisk mening",
    ],
  compatibleFamilyIds: [
      "power-equations.isolate-root.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_03_06);

export default context_hf_mat_c_03_06;
