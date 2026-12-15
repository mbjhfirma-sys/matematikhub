import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-02-02 ("Forkortelse og forlængelse af brøker",
 * chapter "Brøkregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_02_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-02-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne forkorte og forlænge en brøk ved at dividere eller multiplicere tæller og nævner med det samme tal, forskelligt fra nul. Eleven skal forstå, hvorfor brøkens værdi ikke ændres, og eksempelvis kunne forklare, hvorfor 2/4=1/2.",
  definitions: [
      "at forkorte en brøk: dividere tæller og nævner med det samme tal forskelligt fra nul, uden at ændre brøkens værdi",
      "at forlænge en brøk: multiplicere tæller og nævner med det samme tal forskelligt fra nul, uden at ændre brøkens værdi",
    ],
  conceptsIntroduced: [
      "en brøks værdi er uændret, så længe tæller og nævner ændres med samme faktor (forholdet mellem dem bevares)",
      "en brøk er forkortet helt, når tæller og nævner ikke har nogen fælles positiv divisor større end 1",
      "man kan forkorte i flere trin og nå samme resultat som ved at dividere med ét større tal på én gang",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "finde en fælles divisor for tæller og nævner og dividere begge med den",
      "gange tæller og nævner med samme tal for at forlænge en brøk",
      "forkorte i flere trin ved at finde successive fælles divisorer",
    ],
  workedExamples: [
      "2/4 = 1/2 (divideret med 2)",
      "1/2 = 3/6 (ganget med 3)",
      "12/18 = 2/3 (divideret med 6)",
      "42/56 → 21/28 (divideret med 2) → 3/4 (divideret med 7)",
      "modeksempel: kun at dividere tælleren i 2/4 giver 1/4 — en ændret værdi, ikke en gyldig forkortelse",
    ],
  prerequisiteConcepts: [
      "hvad er en brøk (HF-MAT-C-02-01)",
      "divisorer/multiplikation af hele tal",
    ],
  excludedConcepts: [
      "addition og subtraktion af brøker med fællesnævner — næste lektioner (HF-MAT-C-02-03/04)",
    ],
  expectedAbilities: [
      "forkorte en brøk helt",
      "forlænge en brøk til en given nævner",
      "forklare hvorfor man skal ændre tæller og nævner med samme faktor",
    ],
  compatibleFamilyIds: [
      "fraction-simplify.reduce.v1",
      "fraction-simplify.extend.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_02_02);

export default context_hf_mat_c_02_02;
