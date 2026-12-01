import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-09 ("Bestemmelse af x ud fra en funktionsværdi",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse ligninger af typen f(x)=k grafisk og algebraisk, hvor det er muligt. Eleven skal forstå, at man kender outputværdien og søger den eller de inputværdier, som giver dette resultat.",
  definitions: [
      "at løse f(x)=k betyder at finde den eller de x-værdier, hvis funktionsværdi er netop k",
    ],
  conceptsIntroduced: [
      "grafisk løses f(x)=k ved at gå fra k på y-aksen vandret til grafen og derfra lodret ned til x-aksen — den modsatte vej af at aflæse f(x)",
      "algebraisk løses f(x)=k ved at indsætte forskriften og løse den resulterende ligning for x",
      "en ligning af typen f(x)=k kan have én løsning (lineær forskrift), flere løsninger (fx en parabel skåret af en vandret linje to steder), eller ingen reel løsning (den vandrette linje rammer slet ikke grafen)",
    ],
  formulasTaught: [
      "f(x) = 2x+3",
      "g(x) = x²",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "løse en ligning af typen ax+b=k for x ved at trække b fra og dividere med a",
      "kontrollere en løsning ved at indsætte den i den oprindelige forskrift",
    ],
  workedExamples: [
      "f(x)=2x+3, løs f(x)=11: 2x+3=11 → 2x=8 → x=4",
      "g(x)=x², løs g(x)=4: x=-2 og x=2 (to løsninger)",
      "g(x)=x², løs g(x)=-1: ingen reel løsning, da et kvadrat aldrig er negativt",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-08 (aflæsning af funktionsværdier)",
      "lineære ligninger (HF-MAT-C-05-06)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "løse en ligning af typen f(x)=k algebraisk, når f er en lineær forskrift",
      "forklare forskellen mellem at bestemme f(x) for et kendt x og at løse f(x)=k for et kendt output",
    ],
  compatibleFamilyIds: [
      "function-graph.find-input.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_09);

export default context_hf_mat_c_09_09;
