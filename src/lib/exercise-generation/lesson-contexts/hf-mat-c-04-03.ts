import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-04-03 ("Reduktion af algebraiske udtryk",
 * chapter "Algebra og bogstavregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_04_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-04-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne samle ens led og reducere matematiske udtryk. Eleven skal forstå, hvorfor 3x+5x=8x, men hvorfor 3x+5 ikke kan reduceres på samme måde.",
  definitions: [
      "at reducere et algebraisk udtryk betyder at gøre det enklere ved at samle ens led, uden at ændre udtrykkets værdi",
      "ens led har samme variabel(-del), fx samme bogstav i samme potens — kun ens led kan lægges sammen eller trækkes fra hinanden",
    ],
  conceptsIntroduced: [
      "når man lægger ens led sammen, lægger man koefficienterne sammen og beholder den fælles bogstavdel",
      "et x-led og et konstant led er forskellige slags led og kan ikke samles til ét led",
      "led med forskellige bogstaver (x og y), eller samme bogstav i forskellig potens (x og x²), er ikke ens led",
      "man kan kontrollere en reduktion ved at indsætte en konkret værdi for x i både det oprindelige og det reducerede udtryk",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "gruppere ens led i et udtryk",
      "lægge koefficienterne for ens led sammen eller trække dem fra hinanden",
      "kontrollere en reduktion ved at indsætte en talværdi for variablen før og efter",
    ],
  workedExamples: [
      "3x+5x=8x",
      "4x+7+2x−3 = 6x+4",
      "2x+3y kan ikke samles til 5x",
      "2x²+5x−3x²+x−4 = −x²+6x−4 (kontrolleret med x=2: begge giver 4)",
    ],
  prerequisiteConcepts: [
      "algebraiske udtryk (HF-MAT-C-04-02)",
    ],
  excludedConcepts: [
      "multiplikation ind i parenteser — næste lektion (HF-MAT-C-04-04)",
    ],
  expectedAbilities: [
      "samle ens led i et algebraisk udtryk",
      "forklare hvorfor kun ens led kan samles",
      "kontrollere en reduktion ved indsættelse af en talværdi",
    ],
  compatibleFamilyIds: [
      "algebra-basics.combine-like-terms.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_04_03);

export default context_hf_mat_c_04_03;
