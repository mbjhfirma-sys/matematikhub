import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-01-02 ("Tallinjen og negative tal",
 * chapter "Tal og grundlæggende regning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_01_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-01-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvordan positive og negative tal placeres på en tallinje. Eleven skal kunne sammenligne tals størrelse og forstå betydningen af nul. Eleven skal kunne visualisere addition og subtraktion som bevægelser på tallinjen.",
  definitions: [
      "en tallinje er en vandret linje med lige store afstande mellem talmærkerne, nul i midten, positive tal til højre og negative tal til venstre",
    ],
  conceptsIntroduced: [
      "positive tal ligger til højre for nul, negative tal til venstre",
      "et tals størrelse afgøres af dets position på tallinjen, ikke af cifrenes størrelse (−1 er større end −4, selvom 4 > 1)",
      "nul er hverken positivt eller negativt",
      "addition som bevægelse til højre, subtraktion som bevægelse til venstre",
      "afstanden mellem to tal på tallinjen (fx som en temperaturforskel)",
    ],
  formulasTaught: [],
  notationTaught: [
      "tallinje med nulpunkt, positive tal til højre, negative tal til venstre",
    ],
  calculationMethodsTaught: [
      "finde et tal på tallinjen ved at tælle skridt fra nul i den rigtige retning",
      "udføre addition/subtraktion som skridt til højre/venstre fra startpunktet",
      "sammenligne to tals størrelse ved at se hvilket der ligger længst til højre",
      "finde forskellen mellem to tal (fx temperaturer) som antal skridt mellem dem",
    ],
  workedExamples: [
      "−2 + 5 = 3 (start ved −2, fem skridt til højre)",
      "3 − 5 = −2 (start ved 3, fem skridt til venstre)",
      "−6 og −2: −2 er størst, fordi det ligger længst til højre",
      "temperaturen stiger fra −6° til 4°: en stigning på 10 grader, svarende til 4 − (−6) = 10",
    ],
  prerequisiteConcepts: [
      "kendskab til positive og negative tal (talmængder)",
    ],
  excludedConcepts: [
      "multiplikation og division af negative tal — en senere lektion (HF-MAT-C-01-04)",
      "regningsarternes hierarki",
    ],
  expectedAbilities: [
      "placere og sammenligne positive og negative tal på en tallinje",
      "visualisere og udføre addition/subtraktion af negative tal som bevægelser på tallinjen",
    ],
  compatibleFamilyIds: [
      "number-line.integer-arithmetic.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_01_02);

export default context_hf_mat_c_01_02;
