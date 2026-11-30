import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-03-07 ("Videnskabelig notation",
 * chapter "Potenser og rødder") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_03_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-03-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne skrive meget store og meget små tal ved hjælp af tierpotenser. Eleven skal forstå notationen a·10^n, hvor 1≤a<10 for positive tal, og kunne omregne mellem almindelig decimalnotation og videnskabelig notation.",
  definitions: [
      "videnskabelig notation skriver et tal som a·10^n, hvor a (for positive tal) opfylder 1≤a<10, og n er et helt tal",
      "eksponenten n fortæller hvor mange pladser decimaltegnet skal flyttes for at få den oprindelige værdi tilbage",
    ],
  conceptsIntroduced: [
      "store tal får en positiv eksponent (kommaet flyttes til venstre ved omskrivning til videnskabelig notation)",
      "små tal (mellem 0 og 1) får en negativ eksponent (kommaet flyttes til højre)",
      "bogstavet E i et digitalt værktøj er en anden skrivemåde for samme tierpotens, fx 7,2E−4",
      "minustegn foran selve tallet og minustegn i eksponenten er to forskellige ting og kan forekomme uafhængigt af hinanden",
    ],
  formulasTaught: [
      "a · 10^n, hvor 1 ≤ a < 10 (for positive tal)",
    ],
  notationTaught: [
      "videnskabelig notation a·10^n",
      "E-notation, fx 7,2E−4",
    ],
  calculationMethodsTaught: [
      "omskrive et stort tal til videnskabelig notation ved at flytte kommaet til efter det første betydende ciffer og tælle antal pladser som positiv eksponent",
      "omskrive et lille tal (mellem 0 og 1) til videnskabelig notation med en negativ eksponent",
      "omskrive fra videnskabelig notation tilbage til almindelig notation ved at flytte kommaet i den angivne retning og tilføje nuller efter behov",
    ],
  workedExamples: [
      "3.600.000 = 3,6 · 10^6",
      "4,25 · 10^4 = 42.500",
      "0,00072 = 7,2 · 10^(−4)",
      "0,00048 m = 4,8 · 10^(−4) m",
      "4.800 m = 4,8 · 10^3 m",
      "−4.800 = −4,8 · 10^3",
    ],
  prerequisiteConcepts: [
      "potensregneregler (HF-MAT-C-03-02)",
      "nulte og negative eksponenter (HF-MAT-C-03-03)",
      "decimaltal (HF-MAT-C-01-06)",
    ],
  excludedConcepts: [
      "beregninger (addition, multiplikation) med tal i videnskabelig notation — ikke behandlet i denne lektion",
    ],
  expectedAbilities: [
      "omskrive et stort eller lille tal til videnskabelig notation",
      "omskrive fra videnskabelig notation til almindelig decimalnotation",
      "genkende E-notation fra et digitalt værktøj som en tierpotens",
    ],
  compatibleFamilyIds: [
      "scientific-notation.convert.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_03_07);

export default context_hf_mat_c_03_07;
