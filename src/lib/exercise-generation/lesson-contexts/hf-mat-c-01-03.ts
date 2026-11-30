import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-01-03 ("De fire regningsarter",
 * chapter "Tal og grundlæggende regning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_01_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-01-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå addition, subtraktion, multiplikation og division. Eleven skal kunne anvende regningsarterne på positive og negative tal og forstå sammenhængen mellem de modsatte regningsarter, eksempelvis multiplikation og division.",
  definitions: [
      "addition: at lægge sammen",
      "subtraktion: at trække fra — den modsatte regningsart af addition",
      "multiplikation: at gange flere ens grupper sammen",
      "division: at dele i lige store grupper — den modsatte regningsart af multiplikation",
    ],
  conceptsIntroduced: [
      "multiplikation som gentagen addition af samme tal (3 grupper af 4 = 4+4+4 = 3·4)",
      "division kan kontrolleres ved multiplikation, og omvendt",
      "man kan ikke dividere med 0",
      "et sammensat praktisk regnestykke kan løses med flere regningsarter i rækkefølge",
    ],
  formulasTaught: [],
  notationTaught: [
      "+, −, · (gange), ÷ (divideret med)",
    ],
  calculationMethodsTaught: [
      "vælge den rigtige regningsart ud fra hvad opgaven spørger om",
      "kontrollere division ved at gange facit med divisor",
      "løse et sammensat praktisk regnestykke med flere regningsarter i rækkefølge",
    ],
  workedExamples: [
      "4 + 3 = 7",
      "7 − 3 = 4",
      "3 · 4 = 12 (tre grupper af fire)",
      "12 ÷ 3 = 4 (kontrolleret med 4 · 3 = 12)",
      "−4 + 3 = −1, −4 − 3 = −7, 3 · (−4) = −12, −12 ÷ 3 = −4",
      "2 kasser à 6 flasker + 5 løse − 3 fjernet, derefter delt mellem 2 personer = 7 hver",
    ],
  prerequisiteConcepts: [
      "kendskab til positive og negative tal",
    ],
  excludedConcepts: [
      "fortegnsregler for multiplikation/division med to negative tal — udfoldes i næste lektion (HF-MAT-C-01-04)",
      "regningsarternes hierarki ved blandede regnestykker uden en given rækkefølge",
    ],
  expectedAbilities: [
      "udføre de fire regningsarter med positive og negative tal",
      "vælge korrekt regningsart i en praktisk sammenhæng",
      "kontrollere et resultat med den modsatte regningsart",
    ],
  compatibleFamilyIds: [
      "basic-arithmetic.four-operations.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_01_03);

export default context_hf_mat_c_01_03;
