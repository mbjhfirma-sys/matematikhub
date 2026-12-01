import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-02 ("Hældningskoefficienten a",
 * chapter "Lineære funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_10_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at hældningskoefficienten a beskriver ændringen i funktionsværdien, når x øges med én. Eleven skal kunne aflæse og fortolke hældningen og forstå, hvordan en ændring af a påvirker grafens stejlhed og retning.",
  definitions: [
      "hældningskoefficienten (stigningstallet) a er den lodrette ændring divideret med den vandrette ændring mellem to punkter på grafen — den angiver, hvor meget y ændrer sig pr. x-enhed",
    ],
  conceptsIntroduced: [
      "a kan beregnes mellem ethvert par af punkter på linjen, ikke kun ved x=0 og x=1 — resultatet er altid det samme",
      "a>0 giver en voksende (stigende) linje, a<0 giver en aftagende (faldende) linje, a=0 giver en vandret linje",
      "en større talværdi af a gør linjen stejlere, uanset fortegn",
      "i en praktisk model har a en enhed og en konkret betydning (fx liter pr. minut)",
    ],
  formulasTaught: [
      "f(x) = ax+b",
      "a = (ændring i y) / (ændring i x)",
    ],
  notationTaught: [
      "a",
      "hældningskoefficient",
      "stigningstal",
      "hældningstrekant",
    ],
  calculationMethodsTaught: [
      "tegne en hældningstrekant mellem to punkter på linjen og dividere den lodrette ændring med den vandrette",
      "genkende, at a er konstant for en lineær funktion, uanset hvilket punktpar man vælger",
    ],
  workedExamples: [
      "f(x)=3x+2: fra (0,2) til (1,5): ændring 3/1 = 3",
      "f(x)=3x+2: fra (1,5) til (2,8): ændring 3/1 = 3 (samme a igen)",
      "fra et punkt to enheder til højre og seks op: a = 6/2 = 3",
      "fra et punkt tre enheder til højre og ni ned: a = -9/3 = -3",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-10-01 (hvad er en lineær funktion)",
    ],
  excludedConcepts: [
      "aflæsning af begyndelsesværdien b — HF-MAT-C-10-03",
      "aflæsning af både a og b direkte fra en graf uden forskrift — HF-MAT-C-10-05",
    ],
  expectedAbilities: [
      "bestemme hældningskoefficienten a, når to punkter på en lineær funktions graf er givet",
    ],
  compatibleFamilyIds: [
      "linear-function.slope-from-points.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_10_02);

export default context_hf_mat_c_10_02;
