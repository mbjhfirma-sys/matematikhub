import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-07 ("Middelværdi og
 * gennemsnit").
 */
const hfMatC1907Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne middelværdien (gennemsnittet) af et datasæt som summen af observationerne divideret med antallet af observationer, og forstå dens fortolkning som en ligelig fordeling.",
  definitions: ["middelværdien (gennemsnittet), x̄, er summen af alle observationsværdier divideret med antallet af observationer, n"],
  conceptsIntroduced: [
    "middelværdien beskriver, hvilken værdi hver observation ville have, hvis den samlede sum blev fordelt ligeligt på alle observationer",
    "middelværdien behøver ikke være en værdi, der faktisk forekommer i datasættet",
    "alle observationer tælles med i både tæller og nævner, også gentagelser og nuller",
  ],
  formulasTaught: ["x̄ = (x₁ + x₂ + ... + xₙ) / n"],
  notationTaught: ["x̄ (x streg) for middelværdien", "n for antallet af observationer"],
  calculationMethodsTaught: ["læg alle observationerne sammen, og dividér med antallet af observationer"],
  workedExamples: ["2,4,6,8,10 → sum=30, n=5, x̄=6", "2,4,7,9 → sum=22, n=4, x̄=5,5", "0,2,4 → sum=6, n=3, x̄=2"],
  prerequisiteConcepts: ["HF-MAT-C-19-02 (ugrupperede observationer)"],
  excludedConcepts: ["middelværdi fra en hyppighedstabel (vægtet gennemsnit) — det er en senere lektion (19-08)"],
  expectedAbilities: ["beregne middelværdien af et datasæt af rå observationer"],
  compatibleFamilyIds: ["statistics-basics.describe-dataset.v1"],
};

lessonContextSchema.parse(hfMatC1907Context);

export default hfMatC1907Context;
