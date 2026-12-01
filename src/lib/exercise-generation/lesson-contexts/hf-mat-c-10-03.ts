import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-03 ("Begyndelsesværdien b",
 * chapter "Lineære funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_10_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at b=f(0), og at b angiver grafens skæring med y-aksen. Eleven skal kunne aflæse b på en graf og fortolke begyndelsesværdien i en praktisk sammenhæng.",
  definitions: [
      "begyndelsesværdien b er funktionsværdien ved x=0 — på grafen er det y-koordinaten i skæringspunktet med y-aksen",
    ],
  conceptsIntroduced: [
      "f(0) = a·0+b = b for enhver lineær funktion — leddet med a forsvinder altid ved x=0",
      "to parallelle linjer (samme a) med forskellig b er flyttet lodret i forhold til hinanden, uden at hældningen ændres",
      "i en praktisk model er b prisen/værdien ved starttidspunktet (fx et startgebyr), og har typisk en anden enhed/rolle end a",
    ],
  formulasTaught: [
      "f(x) = ax+b",
      "f(0) = b",
    ],
  notationTaught: [
      "b",
      "begyndelsesværdi",
    ],
  calculationMethodsTaught: [
      "indsætte x=0 i forskriften for at finde b",
      "aflæse b direkte som grafens skæringspunkt med y-aksen",
    ],
  workedExamples: [
      "f(x)=2x+5: f(0) = 2·0+5 = 5, så grafen skærer y-aksen ved (0,5)",
      "cykeludlejning p(t)=20t+50: b=50 kr. er startgebyret, uafhængigt af hældningen 20 kr./time",
      "en linje, der skærer y-aksen ved -3, har b = -3, uanset om linjen stiger eller falder",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-10-02 (hældningskoefficienten a)",
    ],
  excludedConcepts: [
      "aflæsning af hældningskoefficienten a — HF-MAT-C-10-02",
      "aflæsning af både a og b direkte fra en graf uden forskrift — HF-MAT-C-10-05",
    ],
  expectedAbilities: [
      "bestemme begyndelsesværdien b, når hældningen a og et punkt (der ikke er skæringspunktet) på funktionens graf er givet",
    ],
  compatibleFamilyIds: [
      "linear-function.intercept-from-point.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_10_03);

export default context_hf_mat_c_10_03;
