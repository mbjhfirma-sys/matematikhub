import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-06 ("Fremskrivningsfaktor",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvordan fremskrivningsfaktoren beskriver en procentvis ændring. Eleven skal kunne anvende formlen F=1+r og forstå, hvorfor en stigning på 15 % svarer til faktoren 1,15, mens et fald på 15 % svarer til faktoren 0,85.",
  definitions: [
      "Fremskrivningsfaktoren F er den faktor, man multiplicerer en størrelse med for at finde den nye værdi efter en procentvis ændring: F = 1 + r.",
    ],
  conceptsIntroduced: [
      "Fremskrivningsfaktoren F = 1 + r",
      "F > 1 svarer til vækst, F = 1 svarer til ingen ændring, 0 < F < 1 svarer til fald",
      "Omregning den anden vej: given F, find r = F - 1, og den almindelige fejltolkning af F (f.eks. at fejlagtigt læse F=0,96 som \"96 % fald\" i stedet for korrekt r=F-1=-0,04=-4 % fald)",
    ],
  formulasTaught: [
      "F = 1 + r",
      "r = F - 1",
    ],
  notationTaught: [
      "Bogstavet F som standardbetegnelse for fremskrivningsfaktoren",
    ],
  calculationMethodsTaught: [
      "Beregning af F ud fra en given procentvis stigning/fald",
      "Beregning af den bagvedliggende procentvise ændring r (og dermed procent) ud fra en given faktor F",
    ],
  workedExamples: [
      "200 kr med +15 % -> F = 1,15 -> 230 kr",
      "200 kr med -15 % -> F = 0,85 -> 170 kr",
      "F = 0,96 -> r = F - 1 = -0,04 = -4 % fald (med eksplicit advarsel mod den forkerte læsning \"96 % fald\")",
      "F = 1,25 -> stigning på +25 %",
    ],
  prerequisiteConcepts: [
      "Vækstraten r og dens fortegn (HF-MAT-C-07-05)",
    ],
  excludedConcepts: [
      "Direkte beregning af en slutværdi S ud fra B og F (hører til HF-MAT-C-07-07)",
      "Gentagne/sammensatte fremskrivningsfaktorer (hører til HF-MAT-C-07-09)",
    ],
  expectedAbilities: [
      "Kan beregne fremskrivningsfaktoren F ud fra en given procentvis stigning eller fald",
      "Kan beregne den bagvedliggende procentvise ændring r (og procent) ud fra en given faktor F",
      "Kan forklare hvorfor F mellem 0 og 1 svarer til et fald, ikke til \"F gange 100 procent fald\"",
    ],
  compatibleFamilyIds: [
      "percentage-rate.growth-factor.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_06);

export default context_hf_mat_c_07_06;
