import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-07 ("Fra funktionsforskrift til graf",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne tegne en funktionsgraf ved at beregne en række funktionsværdier, placere punkterne i koordinatsystemet og tegne grafen. Eleven skal forstå sammenhængen mellem forskriften, tabellen og grafen.",
  definitions: [
      "en funktions graf er mængden af alle punkter (x, f(x)) for de tilladte x-værdier",
    ],
  conceptsIntroduced: [
      "en lineær forskrift (fx f(x)=x+2) giver punkter, der ligger på en ret linje",
      "en ikke-lineær forskrift (fx g(x)=x²) giver punkter på en buet kurve, der ikke må forbindes med rette linjestykker",
      "flere beregnede punkter giver et mere præcist billede af en kurves facon",
    ],
  formulasTaught: [
      "f(x) = x+2",
      "g(x) = x²",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "beregne funktionsværdier for udvalgte x-værdier og bruge dem som punkter til at tegne grafen",
      "afgøre om punkterne skal forbindes med en ret linje (lineær forskrift) eller en kurve (ikke-lineær forskrift)",
    ],
  workedExamples: [
      "f(x)=x+2: (-2,0), (0,2), (2,4) ligger på en ret linje",
      "g(x)=x²: (-2,4), (-1,1), (0,0), (1,1), (2,4) ligger på en parabel",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-04 (koordinatsystemet)",
      "HF-MAT-C-09-06 (værditabeller)",
    ],
  excludedConcepts: [
      "aflæsning af funktionsværdier fra en allerede tegnet graf — HF-MAT-C-09-08",
    ],
  expectedAbilities: [
      "beregne sammenhørende (x, f(x))-punkter for en given lineær forskrift og placere dem korrekt i et koordinatsystem for at konstruere grafen",
    ],
  compatibleFamilyIds: [
      "function-graph.construct.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_07);

export default context_hf_mat_c_09_07;
