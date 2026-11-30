import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-03-01 ("Hvad er en potens?",
 * chapter "Potenser og rødder") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_03_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-03-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvad en potens er, og kende begreberne grundtal og eksponent. Eleven skal kunne forklare, hvorfor 2^4=2·2·2·2=16, og forstå forskellen mellem en potens og almindelig multiplikation.",
  definitions: [
      "en potens er et udtryk a^n, hvor grundtallet a fortæller hvad vi ganger med, og en positiv hel eksponent n fortæller hvor mange gange grundtallet optræder som faktor",
      "a^2 kaldes også 'a i anden' eller 'a kvadreret', a^3 kaldes 'a i tredje' eller 'a kuberet'",
    ],
  conceptsIntroduced: [
      "en potens med positiv hel eksponent er en kort skrivemåde for gentagen multiplikation af samme grundtal",
      "en potens og en almindelig multiplikation (grundtal gange eksponent) er ikke det samme (fx 2^4=16 men 2·4=8)",
      "fortegnsregler: (−3)^2 = 9, men −3^2 = −9 (minus hører kun til grundtallet hvis der er parentes om det)",
      "en potens kan illustreres geometrisk: a^2 som areal af et kvadrat, a^3 som rumfang af en terning",
    ],
  formulasTaught: [],
  notationTaught: [
      "a^n (grundtal a, eksponent n, hævet og placeret til højre for grundtallet)",
    ],
  calculationMethodsTaught: [
      "udregne en potens ved at skrive den ud som gentagen multiplikation",
      "skelne mellem en potens og en multiplikation med eksponenten som faktor",
    ],
  workedExamples: [
      "2^4 = 2·2·2·2 = 16",
      "3^2 = 9 (areal af kvadrat med side 3)",
      "3^3 = 27 (rumfang af terning med side 3)",
      "(−3)^2 = 9, men −3^2 = −9",
      "2^5 = 32, mens 5^2 = 25 — grundtal og eksponent kan ikke ombyttes",
    ],
  prerequisiteConcepts: [
      "de fire regningsarter (HF-MAT-C-01-03)",
      "regningsarternes hierarki (HF-MAT-C-01-05)",
    ],
  excludedConcepts: [
      "potensregneregler for multiplikation/division af potenser — næste lektion (HF-MAT-C-03-02)",
      "nulte og negative eksponenter — senere lektion (HF-MAT-C-03-03)",
    ],
  expectedAbilities: [
      "forklare betydningen af grundtal og eksponent",
      "udregne en potens med positiv hel eksponent",
      "forklare forskellen mellem en potens og almindelig multiplikation",
    ],
  compatibleFamilyIds: [
      "power-meaning.evaluate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_03_01);

export default context_hf_mat_c_03_01;
