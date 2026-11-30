import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-04-02 ("Algebraiske udtryk",
 * chapter "Algebra og bogstavregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_04_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-04-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne læse og forstå algebraiske udtryk som 3x+5. Eleven skal kende begreberne led, faktor, koefficient og konstant og forstå, at 3x betyder 3·x.",
  definitions: [
      "et led er en del af et udtryk, adskilt fra de øvrige dele af plus eller minus",
      "en faktor er en del af et led, der ganges med en anden del",
      "koefficienten er tallet der står direkte foran en variabel i et led (fortæller hvor mange gange vi har variablen)",
      "et konstant led indeholder ingen variabel og ændrer sig ikke når variablen ændrer værdi",
    ],
  conceptsIntroduced: [
      "et gangetegn mellem et tal og en variabel udelades normalt (3x betyder 3·x)",
      "forskellen mellem et algebraisk udtryk (uden lighedstegn) og en ligning (med lighedstegn)",
      "et udtryk kan have flere led af forskellig type, fx et x²-led, et x-led og et konstant led",
    ],
  formulasTaught: [],
  notationTaught: [
      "3x som forkortelse for 3·x",
      "x² for x·x",
    ],
  calculationMethodsTaught: [
      "identificere leddene i et algebraisk udtryk (adskilt af plus/minus)",
      "identificere koefficient og variabel(-del) i et led",
      "indsætte en værdi for variablen og beregne udtrykkets værdi",
    ],
  workedExamples: [
      "3x+5 med x=4: 3·4+5=17",
      "3x−2: leddene er 3x og −2",
      "4x²−2x+7 med x=3: 4·9−6+7=37",
      "udtryk uden lighedstegn (3x+5) vs. ligning (3x+5=17)",
    ],
  prerequisiteConcepts: [
      "hvad er en variabel (HF-MAT-C-04-01)",
      "potenser (HF-MAT-C-03-01)",
    ],
  excludedConcepts: [
      "reduktion af ens led — næste lektion (HF-MAT-C-04-03)",
    ],
  expectedAbilities: [
      "identificere led, faktorer, koefficient og konstant led i et algebraisk udtryk",
      "forklare at 3x betyder 3·x",
      "beregne værdien af et algebraisk udtryk for en given x-værdi",
    ],
  compatibleFamilyIds: [
      "algebra-basics.identify-terms.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_04_02);

export default context_hf_mat_c_04_02;
