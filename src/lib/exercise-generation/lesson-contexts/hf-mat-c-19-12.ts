import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-12 ("Kvartilsæt").
 */
const hfMatC1912Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde og angive kvartilsættet (Q1, m, Q3) for et datasæt, i den rigtige rækkefølge, og forstå hvad de tre tal tilsammen fortæller om fordelingen.",
  definitions: ["kvartilsættet er de tre tal (Q1, m, Q3), skrevet i netop denne rækkefølge, der sammen beskriver de centrale placeringer i en sorteret fordeling"],
  conceptsIntroduced: [
    "rækkefølgen i kvartilsættet er fast: nedre kvartil først, så medianen, så øvre kvartil",
    "kvartilerne opdeler observationerne i fire omtrent lige store dele — med få observationer eller gentagelser er andelene ikke nødvendigvis præcis 25% på hver side",
    "kvartilsættet alene fortæller ikke, hvor mange observationer der er, eller hvad mindste/største observation er",
  ],
  formulasTaught: [],
  notationTaught: ["kvartilsæt skrevet som (Q1, m, Q3)"],
  calculationMethodsTaught: ["find medianen, del i to halvdele, og find Q1 og Q3 som medianerne af hver halvdel"],
  workedExamples: ["1,2,4,4,6,8,9,11,13,14 (10 observationer) → m=7, Q1=4, Q3=11 → kvartilsæt (4,7,11)", "2,4,6,8,10,12 (6 observationer) → kvartilsæt (4,7,10)"],
  prerequisiteConcepts: ["HF-MAT-C-19-11 (nedre og øvre kvartil)"],
  excludedConcepts: ["det udvidede kvartilsæt (med min og max) — det er næste lektion"],
  expectedAbilities: ["finde og angive kvartilsættet (Q1, m, Q3) for et datasæt i den rigtige rækkefølge"],
  compatibleFamilyIds: ["statistics-quartiles.quartile-set.v1"],
};

lessonContextSchema.parse(hfMatC1912Context);

export default hfMatC1912Context;
