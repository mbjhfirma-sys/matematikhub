import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-01-06 ("Decimaltal og forskellige repræsentationer af tal",
 * chapter "Tal og grundlæggende regning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_01_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-01-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at det samme tal kan repræsenteres på forskellige måder. Eleven skal kunne omregne mellem decimaltal, brøker og procent og eksempelvis forstå, at 0,25, ¼ og 25 % repræsenterer samme størrelse.",
  definitions: [
      "en brøk angiver tæller divideret med nævner",
      "procent betyder 'per hundrede'",
      "decimaltal, brøker og procent kan være forskellige skrivemåder for samme størrelse",
    ],
  conceptsIntroduced: [
      "at forkorte en brøk ved at dividere tæller og nævner med samme tal",
      "at omregne en brøk til decimaltal ved division (tæller divideret med nævner)",
      "at omregne decimaltal til procent ved at gange med 100",
      "procent kan have decimaler",
    ],
  formulasTaught: [
      "decimaltal → procent: gang med 100",
      "procent → decimaltal: divider med 100",
    ],
  notationTaught: [
      "brøkstreg (betyder division)",
      "komma som decimaltegn",
      "% som procenttegn",
    ],
  calculationMethodsTaught: [
      "forkorte en brøk til simplest form",
      "omregne en brøk til decimaltal via division",
      "omregne decimaltal til procent (gange med 100) og omvendt (dividere med 100)",
      "omregne en procent med decimaler til en forkortet brøk",
    ],
  workedExamples: [
      "25/100 = 1/4 = 0,25 = 25%",
      "0,6 = 6/10 = 3/5 = 60%",
      "3/8 = 0,375 = 37,5%",
      "12,5% = 0,125 = 1/8",
    ],
  prerequisiteConcepts: [
      "brøker og forkortning",
      "grundlæggende division",
    ],
  excludedConcepts: [
      "brøkregning (addition/subtraktion/multiplikation af brøker) — senere kapitel (HF-MAT-C-02, Brøkregning)",
    ],
  expectedAbilities: [
      "omregne mellem brøk, decimaltal og procent",
      "forkorte en brøk til simplest form",
      "genkende at forskellige skrivemåder kan repræsentere samme værdi",
    ],
  compatibleFamilyIds: [
      "number-representations.convert.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_01_06);

export default context_hf_mat_c_01_06;
