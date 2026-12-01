import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-01 ("Hvad er en funktion?",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at en funktion beskriver en sammenhæng, hvor hver tilladt inputværdi har præcis én tilhørende outputværdi. Eleven skal kunne forstå funktionen som en maskine, hvor et tal indsættes, bearbejdes efter en regel og resulterer i en funktionsværdi.",
  definitions: [
      "en funktion er en fast sammenhæng, der giver præcis én funktionsværdi (output) til hver tilladt inputværdi",
      "input er det tal, der sendes ind i funktionen; output (funktionsværdien) er det tal, der kommer ud",
    ],
  conceptsIntroduced: [
      "en funktion kan godt give samme output til forskellige input (fx x²: -2 og 2 giver begge 4) — det afgørende er kun, at hvert input har ét output, ikke at forskellige input skal give forskellige output",
      "et pil-diagram, hvor samme input har pile til to forskellige output, er IKKE en funktion",
      "en funktion behøver ikke tillade alle tal som input (fx giver et negativt antal billetter ikke mening)",
    ],
  formulasTaught: [],
  notationTaught: [
      "f af x (foregriber HF-MAT-C-09-03's egen notation, her kun introduceret som 'maskinens regel')",
    ],
  calculationMethodsTaught: [
      "afgøre om en given regel eller et pil-diagram er en funktion ved at undersøge, om noget input har mere end ét output",
    ],
  workedExamples: [
      "maskinen 'gang med 2, læg 3 til': input 4 giver output 11 (f(4)=11), uanset hvor mange gange man sender 4 ind",
      "maskinen 'gang med sig selv': input 2 og input -2 giver begge output 4 — stadig en funktion",
      "pil-diagram hvor 3 har pile til både 6 og 8 — ikke en funktion, fordi samme input har to output",
    ],
  prerequisiteConcepts: [
      "grundlæggende regning (HF-MAT-C-01)",
    ],
  excludedConcepts: [
      "formel funktionsnotation f(x) som skrivemåde — introduceres systematisk i HF-MAT-C-09-03",
      "uafhængig/afhængig variabel som begreb — introduceres i HF-MAT-C-09-02",
    ],
  expectedAbilities: [
      "afgøre, om en given regel eller et pil-diagram beskriver en funktion",
      "forklare funktionen som en maskine, der omsætter input til output efter en fast regel",
    ],
  compatibleFamilyIds: [
      "function-machine.explore.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_01);

export default context_hf_mat_c_09_01;
