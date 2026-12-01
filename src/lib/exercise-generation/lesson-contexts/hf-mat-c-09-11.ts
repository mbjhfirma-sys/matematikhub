import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-11 ("Relevante intervaller og grafvinduer",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_11: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at en funktion i en praktisk model ofte kun er relevant inden for et bestemt interval. Eleven skal kunne vælge et passende grafvindue og tegne grafen i et angivet interval, eksempelvis fra x=0 til x=24. Definitionsmængde og værdimængde introduceres i denne praktiske sammenhæng uden en systematisk teoretisk gennemgang.",
  definitions: [
      "et interval er et sammenhængende stykke af tallinjen, skrevet [a;b] når begge endepunkter er med",
      "definitionsmængden er her de inputværdier, modellen tillader; værdimængden er de tilhørende outputværdier, i denne praktiske sammenhæng",
      "et grafvindue er det udsnit af koordinatsystemet, man vælger at se — det ændrer ikke funktionen selv, kun hvad man kan se",
    ],
  conceptsIntroduced: [
      "en forskrift kan godt beregnes uden for det relevante interval, men resultatet giver ikke altid mening i modellen (fx negativt vand i en tank)",
      "man skal vælge grafvinduet, så det viser hele det relevante forløb for opgaven",
    ],
  formulasTaught: [
      "V(t) = 120-5t (vandtank: 120 liter, 5 liter/minut ud)",
    ],
  notationTaught: [
      "[a;b] for et interval",
    ],
  calculationMethodsTaught: [
      "finde grænsen for et relevant interval ved at løse modellens forskrift for det punkt, hvor den ikke længere giver mening (fx V(t)=0)",
      "vælge et grafvindue, der viser hele det relevante interval",
    ],
  workedExamples: [
      "V(t)=120-5t: modellen er relevant for t i [0;24], fundet ved at løse 120-5t=0 → t=24",
      "V(30) = 120-150 = -30 — matematisk gyldigt udtryk, men giver ikke mening (negativt vand)",
      "V(18) = 120-90 = 30 liter — ligger inden for det relevante interval",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-05 (beregning af funktionsværdier)",
      "lineære ligninger (HF-MAT-C-05-06)",
    ],
  excludedConcepts: [
      "systematisk teori for definitionsmængde/værdimængde for generelle funktioner",
    ],
  expectedAbilities: [
      "finde grænsen for en praktisk models relevante interval ved at løse for det punkt, hvor modellen ophører med at give mening",
      "forklare hvorfor en beregnet funktionsværdi uden for det relevante interval ikke nødvendigvis giver mening",
    ],
  compatibleFamilyIds: [
      "function-model.domain-boundary.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_11);

export default context_hf_mat_c_09_11;
