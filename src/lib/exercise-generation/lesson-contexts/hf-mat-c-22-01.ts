import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-01 ("Hvad er sandsynlighed?").
 */
const hfMatC2201Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå sandsynlighed som et tal, der beskriver muligheden for, at et bestemt udfald eller en hændelse indtræffer. Eleven skal forstå, at sandsynligheder ligger mellem 0 og 1 og også kan angives i procent.",
  definitions: [
    "sandsynlighed er et tal mellem 0 og 1 (eller 0% og 100%), der beskriver, hvor sandsynligt et udfald eller en hændelse er i en given model",
    "sandsynlighed 0 betyder, at noget ikke kan ske i modellen; sandsynlighed 1 (100%) betyder, at det er sikkert",
  ],
  conceptsIntroduced: [
    "sandsynlighed beskriver en model for forsøget, ikke en garanti for det enkelte resultat (man kan kaste en terning 6 gange uden at få en sekser)",
    "sandsynlighed som brøk kan omregnes til procent ved at gange med 100",
    "for en fair terning er alle seks sider lige sandsynlige; for en urimelig terning kan sandsynlighederne være forskellige",
  ],
  formulasTaught: ["sandsynlighed som procent = sandsynlighed som decimaltal · 100"],
  notationTaught: ["sandsynligheder angivet som decimaltal mellem 0 og 1, eller som procent mellem 0% og 100%"],
  calculationMethodsTaught: ["tælle gunstige udfald blandt lige sandsynlige udfald og danne en brøk (uddybes i senere lektioner)"],
  workedExamples: ["P(slå en sekser) = 1/6 ≈ 0,1667 ≈ 16,7%", "P(slå et lige tal) = 3/6 = 1/2 = 50%", "P(slå et tal mindre end 3) = 2/6 = 1/3 ≈ 33,3%"],
  prerequisiteConcepts: [],
  excludedConcepts: ["formel notation for udfaldsrum og hændelser — det er HF-MAT-C-22-03/22-04"],
  expectedAbilities: ["forklare, hvad et sandsynlighedstal betyder, og omregne mellem decimaltal og procent"],
  compatibleFamilyIds: ["probability.favorable-outcomes.v1"],
};

lessonContextSchema.parse(hfMatC2201Context);

export default hfMatC2201Context;
