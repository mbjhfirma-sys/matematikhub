import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-05 ("Kumuleret frekvens for
 * grupperede observationer").
 */
const hfMatC2005Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne den kumulerede frekvens ved en given intervalgrænse, ved at lægge intervalfrekvenserne sammen i stigende rækkefølge af intervalgrænse.",
  definitions: ["den kumulerede frekvens ved en intervalgrænse er summen af intervalfrekvenserne for alle intervaller, der ligger helt før og med den grænse"],
  conceptsIntroduced: [
    "den kumulerede frekvens ved den NEDERSTE grænse i hele intervalopdelingen er altid 0%",
    "den kumulerede frekvens ved den ØVERSTE grænse i hele intervalopdelingen er altid 100%",
    "kumuleret frekvens kan ALDRIG falde, når man bevæger sig mod en større grænse — kun stige eller forblive uændret",
    "en andel MIDT INDE i et interval (ikke ved en grænse) kan ikke findes præcist ud fra tabellen alene — det kræver en sumkurve (senere lektioner), der antager en jævn fordeling inden for intervallet",
  ],
  formulasTaught: ["kumuleret frekvens(grænse) = summen af intervalfrekvenserne for alle intervaller til og med grænsen"],
  notationTaught: [],
  calculationMethodsTaught: ["læg intervalfrekvenserne sammen i stigende rækkefølge, og brug 100% minus den kumulerede frekvens til 'mindst'-spørgsmål"],
  workedExamples: ["intervalfrekvenser 10%,40%,30%,20% → kumuleret ved 10,20,30,40 minutter: 10%,50%,80%,100%; 'mindst 20 minutter' = 100−50=50%"],
  prerequisiteConcepts: ["HF-MAT-C-20-04 (intervalfrekvens)", "HF-MAT-C-19-05 (kumuleret frekvens)"],
  excludedConcepts: ["sumkurven som graf — det er senere lektioner (20-10 og frem)"],
  expectedAbilities: ["beregne den kumulerede frekvens ved en given intervalgrænse, og bruge den til 'mindst'/'højst'-spørgsmål"],
  compatibleFamilyIds: ["grouped-stats.interval-table.v1"],
};

lessonContextSchema.parse(hfMatC2005Context);

export default hfMatC2005Context;
