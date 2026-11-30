import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-01-04 ("Regning med negative tal",
 * chapter "Tal og grundlæggende regning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_01_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-01-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne lægge negative tal sammen, trække negative tal fra hinanden og multiplicere og dividere med negative tal. Eleven skal forstå fortegnsreglerne og kunne forklare forskellen mellem eksempelvis 5-(-3) og 5+(-3).",
  definitions: [
      "fortegnsregel for multiplikation/division: ens fortegn giver et positivt resultat, forskellige fortegn giver et negativt resultat",
      "at trække et negativt tal fra er det modsatte af at lægge det til (5 − (−3) = 5 + 3)",
    ],
  conceptsIntroduced: [
      "forskellen mellem et regnetegn (operation) og et tals eget fortegn, når to minustegn står ved siden af hinanden",
      "mønster-argument for fortegnsreglen ved multiplikation (nedtælling: 3·(−2), 2·(−2), 1·(−2), 0·(−2), −1·(−2), −2·(−2)...)",
      "samme fortegnsregel gælder for division som for multiplikation",
    ],
  formulasTaught: [],
  notationTaught: [
      "dobbelt fortegn, fx 5 − (−3), hvor parentes bruges om det negative tal for at undgå forveksling",
    ],
  calculationMethodsTaught: [
      "omskrive 'minus et negativt tal' til 'plus det positive tal' (a − (−b) = a + b)",
      "bruge tallinjebevægelser til addition/subtraktion af negative tal",
      "anvende fortegnsreglen ved multiplikation og division: ens fortegn giver plus, forskellige fortegn giver minus",
    ],
  workedExamples: [
      "5 + (−3) = 2",
      "5 − (−3) = 5 + 3 = 8",
      "−2 + (−4) = −6, og −2 − 4 = −6",
      "3 · (−2) = −6",
      "(−3) · (−2) = 6 (ens fortegn)",
      "(−12) ÷ (−3) = 4 (kontrolleret: 4 · (−3) = −12)",
      "−4 − 2 = −6, men −4 − (−2) = −2",
    ],
  prerequisiteConcepts: [
      "tallinjen og negative tal (HF-MAT-C-01-02)",
      "de fire regningsarter (HF-MAT-C-01-03)",
    ],
  excludedConcepts: [
      "regningsarternes hierarki med parenteser/potenser i et sammensat udtryk — næste lektion (HF-MAT-C-01-05)",
    ],
  expectedAbilities: [
      "lægge sammen og trække fra med negative tal, inkl. dobbelt fortegn",
      "anvende fortegnsreglen korrekt ved multiplikation og division",
      "forklare forskellen mellem a − (−b) og a + (−b)",
    ],
  compatibleFamilyIds: [
      "negative-numbers.sign-rules.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_01_04);

export default context_hf_mat_c_01_04;
