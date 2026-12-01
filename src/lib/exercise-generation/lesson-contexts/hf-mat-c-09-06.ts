import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-06 ("Værditabeller",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille og udfylde en værditabel ved at beregne funktionsværdier for forskellige x-værdier. Eleven skal forstå, hvordan hvert talpar i tabellen svarer til et punkt på funktionens graf.",
  definitions: [
      "en værditabel har en række med valgte x-værdier og en række med de tilhørende f(x)-værdier",
      "hver kolonne (x, f(x)) i tabellen svarer til et punkt med disse koordinater på grafen",
    ],
  conceptsIntroduced: [
      "man må ikke udfylde en tabel ved kun at fortsætte et talmønster fra de foregående kolonner — hver celle skal beregnes fra forskriften, da mønstret kan være forskelligt for andre funktioner (fx er ændringerne i x² ikke konstante, selvom de er det for 2x+3)",
    ],
  formulasTaught: [
      "f(x) = 2x+3",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "beregne f(x) for hver valgt x-værdi i tabellen ved at indsætte den i forskriften",
      "omsætte en kolonne (x, f(x)) i tabellen til et punkt i et koordinatsystem",
    ],
  workedExamples: [
      "f(x)=2x+3 for x = -2,-1,0,1,2 giver f(x) = -1,1,3,5,7",
      "tilføjelse af kolonnen x=4 til samme tabel: f(4) = 2·4+3 = 11",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-05 (beregning af funktionsværdier)",
    ],
  excludedConcepts: [
      "at tegne selve grafen fra tabellen — HF-MAT-C-09-07",
    ],
  expectedAbilities: [
      "udfylde en given celle i en værditabel ved at beregne den rigtige funktionsværdi fra forskriften, ikke fra et antaget mønster",
    ],
  compatibleFamilyIds: [
      "function-table.complete.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_06);

export default context_hf_mat_c_09_06;
