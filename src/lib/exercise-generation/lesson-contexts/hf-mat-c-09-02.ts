import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-02 ("Uafhængig og afhængig variabel",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå forskellen mellem den uafhængige variabel x og den afhængige variabel y=f(x). Eleven skal kunne identificere variablerne i praktiske situationer og forklare, hvordan eksempelvis en pris afhænger af den købte mængde.",
  definitions: [
      "den uafhængige variabel (ofte x) er det input, vi vælger først",
      "den afhængige variabel (ofte y eller f(x)) er den værdi, der følger af reglen, når x er valgt",
    ],
  conceptsIntroduced: [
      "y og f(x) betegner samme størrelse — funktionsværdien",
      "et punkts koordinater (x, y) skrives med den uafhængige variabel først og den afhængige anden",
      "man kan godt bruge en model 'baglæns' (kende y og søge x), men det ændrer ikke hvilken variabel der er uafhængig/afhængig i selve modellen",
    ],
  formulasTaught: [
      "y = 30·x (pris for x sandwiches)",
      "V(t) = 5·t (vandmængde efter t minutter)",
    ],
  notationTaught: [
      "x som uafhængig variabel, y som afhængig variabel",
      "f(x) som alternativ skrivemåde for y",
    ],
  calculationMethodsTaught: [
      "identificere hvilken størrelse der er uafhængig (valgt først) og hvilken der er afhængig (bestemt af reglen) i en praktisk situation",
      "opskrive en simpel proportional sammenhæng som en funktionsforskrift (y = a·x)",
    ],
  workedExamples: [
      "sandwich-bod: pris y = 30·x, hvor x er antal sandwiches; f(4) = 120 kr.",
      "vandtank: V(t) = 5·t, hvor t er tid i minutter og V er vandmængde",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-01 (hvad er en funktion)",
    ],
  excludedConcepts: [
      "funktionsnotationens formelle opbygning f(x) — HF-MAT-C-09-03",
    ],
  expectedAbilities: [
      "identificere den uafhængige og den afhængige variabel i en praktisk situation",
      "opskrive en enkel proportional sammenhæng mellem to størrelser som en funktionsforskrift",
    ],
  compatibleFamilyIds: [
      "function-machine.explore.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_02);

export default context_hf_mat_c_09_02;
