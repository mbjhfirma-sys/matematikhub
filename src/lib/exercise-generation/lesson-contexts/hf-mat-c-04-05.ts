import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-04-05 ("Minus foran parenteser",
 * chapter "Algebra og bogstavregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_04_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-04-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne ophæve parenteser med et negativt fortegn foran. Eleven skal forstå, hvorfor alle led i parentesen skifter fortegn, og kunne reducere udtryk som 5x-(2x-3).",
  definitions: [
      "minus foran en parentes svarer til at gange hele parentesen med −1; alle led i parentesen skifter derfor fortegn når parentesen fjernes",
    ],
  conceptsIntroduced: [
      "et led der allerede har minus, skifter til plus, når parentesen med foranstående minus fjernes (og omvendt)",
      "plus foran en parentes svarer til at gange med +1, så fortegnene inde i parentesen forbliver uændrede",
      "det er et typisk fejltrin kun at ændre fortegn på det første led i parentesen",
    ],
  formulasTaught: [
      "−(b+c) = −b−c",
      "+(b+c) = b+c",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "skifte fortegn på hvert led i parentesen, når der står minus direkte foran parentesen",
      "kontrollere resultatet ved at indsætte en talværdi for variablen",
    ],
  workedExamples: [
      "5x−(2x−3) = 5x−2x+3 = 3x+3",
      "10−(4+2) = 10−4−2 = 4",
      "10−(4−2) = 10−4+2 = 8",
      "8−(x+2−5) = 8−x−2+5 = 11−x (kontrolleret med x=4: begge giver 7)",
    ],
  prerequisiteConcepts: [
      "multiplikation ind i parenteser (HF-MAT-C-04-04)",
      "regning med negative tal (HF-MAT-C-01-04)",
    ],
  excludedConcepts: [
      "multiplikation af to parenteser med flere led — næste lektion (HF-MAT-C-04-06)",
    ],
  expectedAbilities: [
      "ophæve en parentes med minus foran ved at skifte fortegn på hvert led",
      "forklare hvorfor også et led der allerede har minus skifter fortegn",
      "reducere udtrykket efter parentesen er fjernet",
    ],
  compatibleFamilyIds: [
      "algebra-expand.negative-sign.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_04_05);

export default context_hf_mat_c_04_05;
