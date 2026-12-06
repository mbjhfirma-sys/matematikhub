import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-18 ("Tegning af boksplot") —
 * content-only. DRAWING a figure is not a skill this platform's
 * text/number answer fields can grade; the underlying numeric skill
 * (finding the five values a box plot would be built from) is already
 * HF-MAT-C-19-13's own family. Its worked example instead walks through
 * the manuscript's own drawing PROCEDURE in words (axis, box placement,
 * median line, whiskers), and its reasoning check targets a real,
 * named mistake (plotting the mean instead of the median).
 */
const hfMatC1918Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-18",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne tegne et korrekt boksplot ud fra et udvidet kvartilsæt: en retvisende talakse, boksen mellem Q1 og Q3, medianlinjen, og linjestykkerne ud til min og max.",
  definitions: [],
  conceptsIntroduced: [
    "talaksen skal have lige store mellemrum mellem tallene, så afstandene på figuren svarer korrekt til de talmæssige forskelle",
    "boksens højde på papiret er IKKE en statistisk størrelse — det er kun dens BREDDE langs talaksen (fra Q1 til Q3), der betyder noget",
    "stregen inde i boksen skal være MEDIANEN, aldrig middelværdien — de to kan være meget forskellige",
    "man skal angive enhed og overskrift, så en anden person kan forstå, hvad figuren viser",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["beregn det udvidede kvartilsæt først, hvis man kun har de rå observationer, før man tegner figuren"],
  workedExamples: ["udvidet kvartilsæt 3,5,8,11,17 (minutter) → boks fra 5 til 11, medianstreg ved 8, linjestykker ud til 3 og 17; KB=6, VB=14"],
  prerequisiteConcepts: ["HF-MAT-C-19-17 (hvad er et boksplot)", "HF-MAT-C-19-13 (udvidet kvartilsæt)"],
  excludedConcepts: [],
  expectedAbilities: ["beskrive, trin for trin, hvordan et korrekt boksplot tegnes ud fra et udvidet kvartilsæt"],
  compatibleFamilyIds: ["statistics-quartiles.quartile-set.v1"],
};

lessonContextSchema.parse(hfMatC1918Context);

export default hfMatC1918Context;
