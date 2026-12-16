import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-02-06 ("Division af brøker",
 * chapter "Brøkregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_02_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-02-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne dividere to brøker med hinanden og forstå, hvorfor division med en brøk svarer til multiplikation med dens omvendte brøk. Eleven skal kunne anvende reglen a/b ÷ c/d = ad/bc under de relevante forudsætninger.",
  definitions: [
      "division med en brøk svarer til multiplikation med dens omvendte brøk (vend tæller og nævner om)",
    ],
  conceptsIntroduced: [
      "division fortæller hvor mange gange en størrelse går op i en anden (fx hvor mange kvart-liter glas der er i 1 liter)",
      "resultatet af en division kan blive større end det oprindelige tal, når man dividerer med en positiv brøk mindre end 1",
      "man vender kun den brøk man dividerer MED, ikke den første brøk",
      "division med nul (eller med brøken 0) er ikke defineret, fordi der ikke findes en omvendt brøk",
    ],
  formulasTaught: [
      "a/b ÷ c/d = (a·d)/(b·c)",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "beholde den første brøk, skifte division til multiplikation, og vende den anden brøk om",
      "visualisere division som 'hvor mange grupper af størrelse X er der i Y'",
    ],
  workedExamples: [
      "1 ÷ 1/4 = 4",
      "3/4 ÷ 1/4 = 3",
      "2/3 ÷ 1/4 = 8/3 (= 2 2/3)",
      "2/3 ÷ 3/5 = 2/3 · 5/3 = 10/9",
      "3/4 ÷ 1/8 = 3/4 · 8/1 = 6",
    ],
  prerequisiteConcepts: [
      "multiplikation af brøker (HF-MAT-C-02-05)",
    ],
  excludedConcepts: [
      "brøker med bogstaver/algebraiske brøker — næste lektion (HF-MAT-C-02-07)",
    ],
  expectedAbilities: [
      "dividere en brøk med en anden brøk ved at gange med den omvendte",
      "forklare hvorfor man vender den brøk man dividerer med",
      "forklare hvorfor resultatet kan blive større end udgangstallet",
    ],
  compatibleFamilyIds: [
      "fraction-arithmetic.division.v1",
      "fraction-arithmetic.division-measuring.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_02_06);

export default context_hf_mat_c_02_06;
