import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-01-05 ("Regningsarternes hierarki",
 * chapter "Tal og grundlæggende regning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_01_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-01-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvilken rækkefølge matematiske beregninger skal udføres i. Eleven skal kunne anvende parenteser, potenser, multiplikation, division, addition og subtraktion i korrekt rækkefølge. Eleven skal eksempelvis forstå, hvorfor 2+3·4=14, mens (2+3)·4=20.",
  definitions: [
      "regnerækkefølgen: parenteser først, så potenser og rødder, derefter multiplikation og division (fra venstre), til sidst addition og subtraktion (fra venstre)",
    ],
  conceptsIntroduced: [
      "en parentes samler et udtryk, der skal behandles som én enhed, og kan ændre regnerækkefølgen",
      "multiplikation og division har samme prioritet og udføres fra venstre mod højre i den rækkefølge de står",
      "addition og subtraktion har samme prioritet og udføres fra venstre mod højre",
      "en potens ved en parentes betyder at hele parentesens værdi skal opløftes",
    ],
  formulasTaught: [],
  notationTaught: [
      "parentes ( )",
      "potens (lille hævet tal, fx 3²)",
    ],
  calculationMethodsTaught: [
      "udregne indholdet af parenteser først",
      "udregne potenser og rødder før multiplikation/division",
      "udføre multiplikation og division fra venstre mod højre",
      "udføre addition og subtraktion fra venstre mod højre, til sidst",
      "skrive hver mellemregning på sin egen linje for at følge rækkefølgen",
    ],
  workedExamples: [
      "2 + 3 · 4 = 2 + 12 = 14",
      "(2 + 3) · 4 = 5 · 4 = 20",
      "(2+1)² + 12÷3 − 2·2 = 9 + 4 − 4 = 9",
      "24 ÷ 6 · 2 = 4 · 2 = 8 (venstre mod højre)",
      "18 − (2+1)² + 4·2 = 18 − 9 + 8 = 17",
    ],
  prerequisiteConcepts: [
      "de fire regningsarter (HF-MAT-C-01-03)",
      "regning med negative tal (HF-MAT-C-01-04)",
      "grundlæggende potenser",
    ],
  excludedConcepts: [
      "potensregler/-regneregler i dybden (fx negative eksponenter) — senere kapitel (HF-MAT-C-03-xx)",
    ],
  expectedAbilities: [
      "udregne et sammensat regnestykke med parenteser, potenser og de fire regningsarter i korrekt rækkefølge",
      "forklare hvorfor en parentes ændrer resultatet",
    ],
  compatibleFamilyIds: [
      "order-of-operations.evaluate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_01_05);

export default context_hf_mat_c_01_05;
