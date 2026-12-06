import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-15 ("Kvartilbredde").
 */
const hfMatC1915Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne kvartilbredden (KB = Q3 − Q1) for et datasæt, og forstå, at den beskriver spredningen blandt de centrale cirka 50% af observationerne, uden at bruge medianen direkte i selve beregningen.",
  definitions: ["kvartilbredden, KB, er øvre kvartil minus nedre kvartil: KB = Q3 − Q1"],
  conceptsIntroduced: [
    "kvartilbredden er længden af selve 'boksen' i et boksplot, målt langs tallinjen",
    "kvartilbredden beskriver spredningen blandt de MIDTERSTE observationer, modsat variationsbredden, der beskriver HELE spændet",
    "en enkelt ekstrem observation kan ændre variationsbredden markant uden at ændre kvartilbredden overhovedet, fordi Q1 og Q3 ikke afhænger af yderpunkterne",
  ],
  formulasTaught: ["KB = Q3 − Q1"],
  notationTaught: ["KB for kvartilbredde"],
  calculationMethodsTaught: ["find Q1 og Q3 efter formelsamlingens metode, og træk Q1 fra Q3"],
  workedExamples: [
    "boksplot med Q1=4 og Q3=12 → KB=12−4=8 minutter",
    "to datasæt med samme median men forskellig KB (fx KB=8 vs. KB=2) — det smallere datasæt har mindre spredning blandt de centrale observationer",
    "ændres kun den største observation fra 12 til 100 i et datasæt, forbliver Q1 og Q3 uændrede, så KB er uændret, selvom variationsbredden ændrer sig markant",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-11 (nedre og øvre kvartil)", "HF-MAT-C-19-14 (variationsbredde)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne kvartilbredden af et datasæt, og forklare forskellen mellem kvartilbredde og variationsbredde"],
  compatibleFamilyIds: ["statistics-quartiles.quartile-set.v1"],
};

lessonContextSchema.parse(hfMatC1915Context);

export default hfMatC1915Context;
