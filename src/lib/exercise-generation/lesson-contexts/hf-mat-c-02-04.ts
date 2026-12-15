import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-02-04 ("Subtraktion af brøker",
 * chapter "Brøkregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_02_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-02-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne trække brøker fra hinanden med både ens og forskellige nævnere. Eleven skal forstå, hvordan en fællesnævner etableres, og hvordan resultatet efterfølgende kan forkortes.",
  definitions: [
      "subtraktion af brøker følger samme fremgangsmåde som addition, men tællerne trækkes fra hinanden i stedet for at blive lagt sammen",
    ],
  conceptsIntroduced: [
      "subtraktion af brøker kræver også en fællesnævner, ligesom addition",
      "resultatet af en subtraktion kan blive negativt, hvis man trækker en større brøk fra en mindre",
      "addition kan bruges til at kontrollere en subtraktion (og omvendt)",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "finde fællesnævner, forlænge begge brøker, trække tællerne fra hinanden og bevare nævneren",
      "forkorte resultatet hvis muligt",
      "kontrollere en subtraktion ved at lægge resultatet og den fratrukne brøk sammen igen",
    ],
  workedExamples: [
      "6/8 − 2/8 = 4/8 = 1/2",
      "3/4 − 1/3 = 9/12 − 4/12 = 5/12",
      "1/4 − 3/4 = −2/4 = −1/2",
      "3/4 liter − 2/5 liter = 15/20 − 8/20 = 7/20 liter",
    ],
  prerequisiteConcepts: [
      "addition af brøker (HF-MAT-C-02-03)",
    ],
  excludedConcepts: [
      "multiplikation og division af brøker — senere lektioner (HF-MAT-C-02-05/06)",
    ],
  expectedAbilities: [
      "trække brøker fra hinanden med samme eller forskellig nævner",
      "forkorte et resultat",
      "kontrollere en subtraktion med addition",
    ],
  compatibleFamilyIds: [
      "fraction-arithmetic.subtraction.v1",
      "fraction-arithmetic.subtraction-cake.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_02_04);

export default context_hf_mat_c_02_04;
