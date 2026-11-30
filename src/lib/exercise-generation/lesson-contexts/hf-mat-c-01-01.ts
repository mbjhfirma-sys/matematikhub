import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-01-01 ("Talmængder",
 * chapter "Tal og grundlæggende regning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_01_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-01-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå forskellen mellem naturlige tal, hele tal, rationale tal og reelle tal. Eleven skal kunne placere forskellige tal i de relevante talmængder og forstå, hvordan talmængderne hænger sammen.",
  definitions: [
      "naturlige tal: de tal vi bruger til at tælle (1, 2, 3, ...) — nogle bøger medregner også 0",
      "hele tal: de naturlige tal, deres negative modstykker og nul",
      "rationalt tal: et tal der kan skrives som en brøk mellem to hele tal, hvor nævneren ikke er nul",
      "irrationalt tal: et tal der ikke kan skrives som en brøk mellem to hele tal (fx kvadratroden af 2)",
      "reelt tal: et tal der er enten rationalt eller irrationalt",
    ],
  conceptsIntroduced: [
      "talmængder som indlejrede cirkler: naturlige tal ligger inde i hele tal, der ligger inde i rationale tal, der ligger inde i reelle tal",
      "et tal kan være medlem af flere talmængder samtidig (fx er 5 både naturligt, helt, rationalt og reelt)",
      "et rodtegn gør ikke i sig selv et tal irrationalt — det er værdien der afgør det (fx kvadratroden af 9 er 3, altså naturligt)",
    ],
  formulasTaught: [],
  notationTaught: [
      "kvadratrodstegn (√) for et tals kvadratrod",
    ],
  calculationMethodsTaught: [
      "afgøre hvilken mindste talmængde et givent tal hører til (fx 0,75 = 3/4 → rationalt, ikke helt)",
      "omskrive et helt tal som en brøk for at vise det er rationalt (fx −3 = −3/1)",
    ],
  workedExamples: [
      "5 er naturligt (og dermed også helt, rationalt og reelt)",
      "−3 er helt og kan skrives som −3/1, så det er også rationalt",
      "½ er rationalt (ikke helt)",
      "kvadratroden af 2 ≈ 1,414 er reelt men irrationalt",
      "0,75 = 3/4 er rationalt, men ikke helt",
      "kvadratroden af 9 = 3 er naturligt, fordi 3·3 = 9",
    ],
  prerequisiteConcepts: [
      "kendskab til positive og negative tal",
      "grundlæggende brøker",
      "kvadratrod som begreb",
    ],
  excludedConcepts: [
      "formel mængdenotation (delmængdetegn, elementtegn) — kun den visuelle cirkel-model indgår",
      "komplekse tal",
    ],
  expectedAbilities: [
      "placere et givet tal i den mindste relevante talmængde og begrunde det",
      "forklare hvorfor et tal er rationalt eller irrationalt",
    ],
  compatibleFamilyIds: [
      "number-sets.classify.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_01_01);

export default context_hf_mat_c_01_01;
