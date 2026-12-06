import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-09 ("Median").
 */
const hfMatC1909Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde medianen af et datasæt — den midterste observation ved et ulige antal observationer, og gennemsnittet af de to midterste ved et lige antal.",
  definitions: ["medianen, m, er den midterste værdi i en sorteret række observationer"],
  conceptsIntroduced: [
    "ved et ULIGE antal observationer er medianen den ene midterste observation",
    "ved et LIGE antal observationer er medianen gennemsnittet af de to midterste — og den behøver derfor ikke selv forekomme i datasættet",
    "gentagelser fjernes IKKE, før medianen findes — de tælles med som alle andre observationer",
    "mindst halvdelen af observationerne ligger på eller under medianen, og mindst halvdelen ligger på eller over den",
  ],
  formulasTaught: [],
  notationTaught: ["m for medianen"],
  calculationMethodsTaught: ["sortér observationerne, og find den midterste (ulige antal) eller gennemsnittet af de to midterste (lige antal)"],
  workedExamples: [
    "9,3,11,1,7 → sorteret 1,3,7,9,11 → median=7 (ulige antal, 5 observationer)",
    "12,2,8,4,10,6 → sorteret 2,4,6,8,10,12 → median=(6+8)/2=7 (lige antal, 6 observationer)",
    "1,3,3,3,8 → median=3 (gentagelser tælles med)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-02 (ugrupperede observationer)"],
  excludedConcepts: ["kvartiler — det er en senere lektion (19-11), som bygger videre på medianbegrebet"],
  expectedAbilities: ["finde medianen af et datasæt, både ved lige og ulige antal observationer"],
  compatibleFamilyIds: ["statistics-basics.describe-dataset.v1"],
};

lessonContextSchema.parse(hfMatC1909Context);

export default hfMatC1909Context;
