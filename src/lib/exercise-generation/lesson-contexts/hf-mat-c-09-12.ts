import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-12 ("Nulpunkter og skæring med akserne",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_12: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at et nulpunkt er en x-værdi, hvor f(x)=0, og at grafens skæring med y-aksen findes ved x=0. Eleven skal kunne bestemme disse værdier ved grafisk aflæsning eller beregning.",
  definitions: [
      "et nulpunkt er en x-værdi, hvor f(x)=0 — det er dér, grafen skærer x-aksen",
      "grafens skæring med y-aksen er punktet (0, f(0))",
    ],
  conceptsIntroduced: [
      "nulpunktet er KUN x-værdien (ikke hele punktet); skæringspunktet med x-aksen er talparret (nulpunkt, 0)",
      "skæringen med y-aksens y-værdi (f(0)) er IKKE et nulpunkt — her er input nul, ikke output",
      "en funktion kan have ét nulpunkt (lineær forskrift), flere nulpunkter (fx en parabel), eller intet reelt nulpunkt (hvis grafen aldrig rammer x-aksen)",
    ],
  formulasTaught: [
      "f(x) = 2x-6",
      "g(x) = x²-4",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "finde nulpunktet ved at løse ligningen f(x)=0 for x",
      "finde skæringen med y-aksen ved at beregne f(0)",
    ],
  workedExamples: [
      "f(x)=2x-6: nulpunkt x=3 (løst fra 2x-6=0), skæring med y-aksen (0,-6)",
      "g(x)=x²-4: nulpunkter x=-2 og x=2",
      "opsparing: 600-100x, nulpunkt x=6 uger (pengene slut), skæring med y-aksen (0,600) (startbeløbet)",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-05 (beregning af funktionsværdier)",
      "lineære ligninger (HF-MAT-C-05-06)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "bestemme en lineær funktions nulpunkt ved at løse f(x)=0",
      "bestemme en funktions skæring med y-aksen ved at beregne f(0)",
      "forklare forskellen mellem et nulpunkt og skæringen med y-aksen",
    ],
  compatibleFamilyIds: [
      "function-graph.intercepts.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_12);

export default context_hf_mat_c_09_12;
