import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-02-03 ("Addition af brøker",
 * chapter "Brøkregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_02_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-02-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne lægge brøker sammen med både ens og forskellige nævnere. Eleven skal forstå, hvorfor brøker med forskellige nævnere først skal omskrives til en fællesnævner, og kunne gennemføre beregningen trin for trin.",
  definitions: [
      "en fællesnævner er et tal som alle de involverede nævnere går op i; brøker skal have samme nævner før tællerne kan lægges sammen",
    ],
  conceptsIntroduced: [
      "brøker med samme nævner lægges sammen ved kun at lægge tællerne sammen og bevare nævneren",
      "brøker med forskellige nævnere skal først forlænges til en fællesnævner",
      "et resultat kan kontrolleres ved størrelses-fornuft (summen af to positive brøker skal være større end hver af dem)",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "finde den mindste fællesnævner ved at liste multipla af hver nævner",
      "forlænge hver brøk til fællesnævneren",
      "lægge tællerne sammen og bevare den fælles nævner",
    ],
  workedExamples: [
      "1/6 + 3/6 = 4/6",
      "1/2 + 1/3 = 3/6 + 2/6 = 5/6",
      "1/4 + 1/8 = 2/8 + 1/8 = 3/8",
      "2/3 + 3/4 = 8/12 + 9/12 = 17/12",
    ],
  prerequisiteConcepts: [
      "hvad er en brøk (HF-MAT-C-02-01)",
      "forkortelse og forlængelse af brøker (HF-MAT-C-02-02)",
    ],
  excludedConcepts: [
      "subtraktion af brøker — næste lektion (HF-MAT-C-02-04)",
      "multiplikation/division af brøker — senere lektioner",
    ],
  expectedAbilities: [
      "finde en fællesnævner for to brøker",
      "lægge brøker med forskellige nævnere sammen",
      "vurdere om et resultat er størrelsesmæssigt rimeligt",
    ],
  compatibleFamilyIds: [
      "fraction-arithmetic.addition.v1",
      "fraction-arithmetic.addition-chocolate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_02_03);

export default context_hf_mat_c_02_03;
