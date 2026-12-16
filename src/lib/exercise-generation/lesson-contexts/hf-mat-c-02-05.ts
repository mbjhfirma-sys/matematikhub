import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-02-05 ("Multiplikation af brøker",
 * chapter "Brøkregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_02_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-02-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne gange en brøk med et helt tal og gange to brøker med hinanden. Eleven skal forstå reglen a/b · c/d = ac/bd og kunne forklare beregningen visuelt ved hjælp af eksempelvis arealmodeller.",
  definitions: [
      "multiplikation af brøker: man ganger tæller med tæller og nævner med nævner (a/b · c/d = (a·c)/(b·d))",
    ],
  conceptsIntroduced: [
      "multiplikation af brøker kræver ikke en fællesnævner, i modsætning til addition/subtraktion",
      "et helt tal kan skrives som en brøk med nævneren 1, og derefter ganges på samme måde",
      "man kan forkorte fælles faktorer i tæller og nævner før man ganger, som en genvej til samme resultat",
      "en arealmodel (et rektangel delt i rækker og kolonner) illustrerer hvorfor man ganger tæller med tæller og nævner med nævner",
    ],
  formulasTaught: [
      "a/b · c/d = (a·c)/(b·d)",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "gange tæller med tæller og nævner med nævner",
      "skrive et helt tal som en brøk med nævner 1 for at gange det med en brøk",
      "forkorte fælles faktorer i tæller og nævner før multiplikation (genvej)",
    ],
  workedExamples: [
      "1/2 · 2/3 = 2/6 = 1/3 (vist med arealmodel: 1 række af 2 ud af 2 rækker af 3 = 2 af 6 felter)",
      "3/4 · 2/5 = 6/20 = 3/10",
      "3 · 2/5 = 3/1 · 2/5 = 6/5 = 1 1/5",
      "6/7 · 14/15 = 4/5, forkortet ved at forkorte 14 og 7, samt 6 og 15, før multiplikation",
    ],
  prerequisiteConcepts: [
      "hvad er en brøk (HF-MAT-C-02-01)",
      "forkortelse af brøker (HF-MAT-C-02-02)",
    ],
  excludedConcepts: [
      "division af brøker — næste lektion (HF-MAT-C-02-06)",
    ],
  expectedAbilities: [
      "gange to brøker med hinanden",
      "gange en brøk med et helt tal",
      "forkorte før eller efter multiplikation og forklare hvorfor begge giver samme resultat",
    ],
  compatibleFamilyIds: [
      "fraction-arithmetic.multiplication.v1",
      "fraction-arithmetic.multiplication-groups.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_02_05);

export default context_hf_mat_c_02_05;
