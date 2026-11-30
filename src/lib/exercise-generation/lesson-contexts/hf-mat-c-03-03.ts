import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-03-03 ("Nulte og negative eksponenter",
 * chapter "Potenser og rødder") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_03_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-03-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvorfor a^0=1, når a≠0, og hvorfor en negativ eksponent svarer til den reciprokke værdi af en potens. Eleven skal eksempelvis kunne beregne 2^-3=1/8.",
  definitions: [
      "a^0 = 1 for ethvert grundtal a forskelligt fra nul",
      "en negativ eksponent svarer til den reciprokke (omvendte) værdi af potensen med den positive eksponent: a^(−n) = 1/a^n",
    ],
  conceptsIntroduced: [
      "mønsteret i en tabel over potenser (dividere med grundtallet hver gang eksponenten sænkes med 1) leder naturligt til a^0=1 og negative eksponenter",
      "potensreglen for division (a^m/a^n=a^(m−n)) bekræfter a^0=1, fordi a^n/a^n både giver 1 og a^0",
      "minustegnet i en negativ eksponent betyder ikke at resultatet er negativt — fortegnet afhænger af grundtallet, ikke kun af eksponenten",
    ],
  formulasTaught: [
      "a^0 = 1 (for a ≠ 0)",
      "a^(−n) = 1/a^n",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "udregne en negativ potens ved først at udregne den tilsvarende positive potens og derefter tage den reciprokke værdi",
      "afgøre fortegnet af en potens med negativt grundtal og negativ eksponent ved grundtallets egne fortegnsregler",
    ],
  workedExamples: [
      "2^3=8, 2^2=4, 2^1=2, 2^0=1 (mønster: divider med 2 hver gang)",
      "2^(−1)=1/2, 2^(−2)=1/4, 2^(−3)=1/8",
      "5^(−2) = 1/5^2 = 1/25 = 0,04",
      "(−5)^(−2) = 1/25 (positivt, grundtal i anden)",
      "(−5)^(−3) = 1/(−125) = −1/125 (negativt, grundtal i ulige potens)",
    ],
  prerequisiteConcepts: [
      "potensregneregler (HF-MAT-C-03-02)",
    ],
  excludedConcepts: [
      "kvadratrødder og n'te rødder — senere lektioner (HF-MAT-C-03-04/05)",
    ],
  expectedAbilities: [
      "forklare hvorfor a^0=1 for a≠0",
      "beregne en potens med negativ eksponent som en reciprok værdi",
      "afgøre fortegnet af en negativ potens korrekt",
    ],
  compatibleFamilyIds: [
      "power-exponents.zero-negative.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_03_03);

export default context_hf_mat_c_03_03;
