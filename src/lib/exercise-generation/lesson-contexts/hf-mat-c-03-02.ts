import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-03-02 ("Potensregneregler",
 * chapter "Potenser og rødder") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_03_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-03-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne multiplicere og dividere potenser med samme grundtal, opløfte en potens i en ny potens samt anvende potensregler på produkter og brøker. Eleven skal forstå og kunne anvende regler som a^m·a^n=a^(m+n), a^m/a^n=a^(m-n), (a^m)^n=a^(mn).",
  definitions: [],
  conceptsIntroduced: [
      "ved multiplikation af potenser med samme grundtal lægges eksponenterne sammen",
      "ved division af potenser med samme grundtal trækkes eksponenterne fra hinanden",
      "ved en potens opløftet i en ny potens ganges eksponenterne",
      "en potens af et produkt eller en brøk fordeles til hver faktor (fx (a·b)^n = a^n·b^n), men dette gælder ikke en potens af en sum",
      "reglerne kræver samme grundtal — forskellige grundtal kan ikke samles ved at lægge eksponenter sammen",
    ],
  formulasTaught: [
      "a^m · a^n = a^(m+n)",
      "a^m / a^n = a^(m−n)",
      "(a^m)^n = a^(m·n)",
      "(a·b)^n = a^n · b^n",
      "(a/b)^n = a^n / b^n",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "lægge eksponenter sammen ved multiplikation af potenser med samme grundtal",
      "trække eksponenter fra hinanden ved division af potenser med samme grundtal",
      "gange eksponenter ved en potens i en potens",
      "fordele en eksponent over et produkt eller en brøk, men ikke over en sum",
    ],
  workedExamples: [
      "2^3 · 2^2 = 2^5 = 32",
      "2^5 / 2^3 = 2^2 = 4",
      "(2^3)^2 = 2^6 = 64",
      "(2·3)^2 = 2^2·3^2 = 4·9 = 36",
      "(2/3)^2 = 2^2/3^2 = 4/9",
      "modeksempel: (2+3)^2 = 25, ikke 2^2+3^2 = 13",
      "(3·5)^2 = 3^2·5^2 = 225, kontrolleret som 15^2 = 225",
    ],
  prerequisiteConcepts: [
      "hvad er en potens (HF-MAT-C-03-01)",
    ],
  excludedConcepts: [
      "nulte og negative eksponenter — næste lektion (HF-MAT-C-03-03)",
    ],
  expectedAbilities: [
      "gange og dividere potenser med samme grundtal",
      "opløfte en potens i en ny potens",
      "anvende potensregler på produkter og brøker, og forklare hvorfor de ikke gælder for summer",
    ],
  compatibleFamilyIds: [
      "power-rules.simplify.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_03_02);

export default context_hf_mat_c_03_02;
