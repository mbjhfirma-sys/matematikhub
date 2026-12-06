import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-03 ("Hyppighed").
 */
const hfMatC1903Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille en hyppighedstabel og finde hyppigheden af en given observationsværdi, samt kontrollere, at summen af hyppighederne svarer til det samlede antal observationer.",
  definitions: ["hyppigheden af en observationsværdi er det antal gange, værdien forekommer i datasættet"],
  conceptsIntroduced: [
    "hyppigheden fortæller et ANTAL (hvor mange gange en værdi forekommer), ikke selve værdien og ikke en andel",
    "hyppigheden af en værdi kan sagtens være forskellig fra selve observationsværdien (fx hyppigheden af værdien 0 kan være 2, ikke 0)",
    "summen af alle hyppigheder i en tabel skal altid være lig med det samlede antal observationer — en nyttig kontrol",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["tæl, hvor mange gange hver værdi forekommer, og kontrollér ved at lægge hyppighederne sammen"],
  workedExamples: ["ti observationer (kæledyr pr. husstand): 1,2,0,1,3,2,1,0,2,1 — hyppighedstabel: 0→2, 1→4, 2→3, 3→1; sum=2+4+3+1=10, som stemmer"],
  prerequisiteConcepts: ["HF-MAT-C-19-02 (ugrupperede observationer)"],
  excludedConcepts: ["frekvens (andel) — det er næste lektions emne, ikke denne"],
  expectedAbilities: ["finde hyppigheden af en given værdi fra en hyppighedstabel, og kontrollere tabellen ved at summere hyppighederne"],
  compatibleFamilyIds: ["statistics-basics.frequency-table.v1"],
};

lessonContextSchema.parse(hfMatC1903Context);

export default hfMatC1903Context;
