import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-03 ("Funktionsnotation og forskrifter",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne læse og forstå notation som f(x), f(3) og y=f(x). Eleven skal forstå forskellen mellem en funktionsforskrift og en funktionsværdi samt forstå, at f(x) ikke betyder f ganget med x.",
  definitions: [
      "funktionsforskriften er den generelle regel (fx f(x)=2x+3), som gælder for alle gyldige x-værdier",
      "en funktionsværdi (fx f(3)=9) er resultatet for ét bestemt input",
    ],
  conceptsIntroduced: [
      "f(x) betyder 'funktionsværdien af f ved input x', IKKE f ganget med x — 2x betyder derimod 2 gange x",
      "to forskellige funktioner (fx f og g) kan give forskellige resultater for samme input",
    ],
  formulasTaught: [
      "f(x) = 2x+3",
      "g(x) = x²+1",
    ],
  notationTaught: [
      "f(x)",
      "f(3)",
      "y = f(x)",
    ],
  calculationMethodsTaught: [
      "erstatte x i forskriften med et konkret tal for at finde en funktionsværdi",
      "regne i rækkefølgen multiplikation/potens før addition, når en funktionsværdi beregnes",
    ],
  workedExamples: [
      "f(x)=2x+3: f(3) = 2·3+3 = 9",
      "g(x)=x²+1: g(3) = 3²+1 = 10 (forskellig fra f(3), selv samme input)",
      "f(x)=2x+3: f(-2) = 2·(-2)+3 = -1",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-01 (hvad er en funktion)",
      "HF-MAT-C-09-02 (uafhængig/afhængig variabel)",
    ],
  excludedConcepts: [
      "beregning af funktionsværdier for andengradsudtryk med negativt input og parentes-fokus — HF-MAT-C-09-05",
      "aflæsning af funktionsværdier på en graf — HF-MAT-C-09-08",
    ],
  expectedAbilities: [
      "læse og forklare notationen f(x), f(3) og y=f(x)",
      "beregne en funktionsværdi ved at indsætte et konkret tal i forskriften",
      "forklare hvorfor f(x) ikke betyder f ganget med x",
    ],
  compatibleFamilyIds: [
      "function-notation.evaluate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_03);

export default context_hf_mat_c_09_03;
