import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-17 ("Hvad er et boksplot?") —
 * content-only, a conceptual/anatomy lesson (what each part of a box
 * plot represents) rather than a new computation — the underlying
 * five-number summary is already HF-MAT-C-19-13's own skill, and
 * reading/computing from one is HF-MAT-C-19-19's. No bar/box-plot
 * rendering widget exists yet (see HF-MAT-C-19-06's own note on this
 * gap) — this lesson's worked example and reasoning check present the
 * five values as text, the same approach `statistics-boxplot.read-and-
 * interpret.v1` already uses for the two lessons that DO get a family.
 */
const hfMatC1917Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-17",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvordan et boksplot er bygget op af det udvidede kvartilsæt (min, Q1, median, Q3, max), og hvad hver del af figuren viser og IKKE viser.",
  definitions: ["et boksplot viser en fordelings udvidede kvartilsæt grafisk: en boks fra Q1 til Q3, en streg ved medianen, og linjestykker ud til min og max"],
  conceptsIntroduced: [
    "boksens kanter er Q1 og Q3; stregen inde i boksen er medianen; linjestykkernes yderpunkter er min og max (efter formelsamlingens enkle konvention)",
    "medianen behøver ikke stå midt i selve boksen — den kan ligge tættere på den ene kant",
    "et boksplot viser IKKE de enkelte observationer, antallet af observationer eller gennemsnittet — kun de fem sammenfattende tal",
    "nogle digitale værktøjer viser outliers som særskilte punkter og lader linjestykkerne ende ved de yderste ikke-outlier-observationer — man skal altid tjekke, hvilken konvention et forelagt diagram bruger",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: ["udvidet kvartilsæt 2,4,6,9,14 → boks fra 4 til 9, medianstreg ved 6, linjestykker ud til 2 og 14; KB=9−4=5, VB=14−2=12"],
  prerequisiteConcepts: ["HF-MAT-C-19-13 (udvidet kvartilsæt)"],
  excludedConcepts: ["at tegne et boksplot selv (næste lektion) eller aflæse et forelagt boksplot (lektion 19-19)"],
  expectedAbilities: ["forklare, hvad hver del af et boksplot viser, og hvad man IKKE kan aflæse direkte fra figuren"],
  compatibleFamilyIds: ["statistics-boxplot.read-and-interpret.v1"],
};

lessonContextSchema.parse(hfMatC1917Context);

export default hfMatC1917Context;
