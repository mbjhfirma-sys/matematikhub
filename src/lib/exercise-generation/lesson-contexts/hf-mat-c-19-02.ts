import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-02 ("Ugrupperede observationer").
 */
const hfMatC1902Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvad ugrupperede observationer er, kunne sortere dem korrekt (uden at fjerne gentagelser), og kunne finde mindsteværdi (min), størsteværdi (max) og det samlede antal observationer.",
  definitions: [
    "en observation er én registreret værdi i et datasæt",
    "ugrupperede data: de enkelte observationsværdier er kendt præcist — modsat grupperede data, hvor man kun kender antallet inden for et interval",
    "min er den mindste observation, max er den største, efter formelsamlingens notation",
  ],
  conceptsIntroduced: [
    "gentagne observationsværdier (fx to elever med samme antal læste bøger) tælles hver for sig — de er stadig to separate observationer, ikke én",
    "en observationsværdi på 0 er en gyldig, rigtig observation (fx '0 bøger læst'), ikke det samme som en manglende besvarelse",
    "sortering ændrer ikke antallet af observationer — en optælling før og efter sortering skal give samme antal",
  ],
  formulasTaught: [],
  notationTaught: ["min = mindste observation", "max = største observation"],
  calculationMethodsTaught: ["sortér observationerne fra mindst til størst, og kontrollér optællingen før og efter"],
  workedExamples: [
    "otte observationer: 3,1,4,2,3,0,2,5 — sorteret: 0,1,2,2,3,3,4,5; min=0, max=5, antal=8",
    "fem observationer: 7,4,7,2,4 — sorteret: 2,4,4,7,7; min=2, max=7, antal=5",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-01 (hvad er statistik)"],
  excludedConcepts: ["grupperede observationer (intervaller) — ikke en del af HF Matematik C's kernestof i denne sammenhæng"],
  expectedAbilities: ["sortere et datasæt korrekt uden at miste gentagelser, og finde min, max og antallet af observationer"],
  compatibleFamilyIds: ["statistics-basics.describe-dataset.v1"],
};

lessonContextSchema.parse(hfMatC1902Context);

export default hfMatC1902Context;
