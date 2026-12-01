import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-05 ("Beregning af funktionsværdier",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne en funktionsværdi ved at indsætte en bestemt x-værdi i funktionsforskriften. Eleven skal eksempelvis kunne beregne f(4), når f(x)=2x+3, og forstå, hvad resultatet repræsenterer.",
  definitions: [
      "at bestemme en funktionsværdi betyder at indsætte en given x-værdi i forskriften og beregne resultatet — ikke at løse en ligning for x",
    ],
  conceptsIntroduced: [
      "et negativt input bør sættes i parentes, når det indsættes i forskriften, for ikke at regne det forkerte udtryk ud (fx ved et kvadrat)",
      "den beregnede funktionsværdi svarer til et punkt på grafen med koordinaterne (x, f(x))",
      "i en praktisk sammenhæng har funktionsværdien en enhed og en konkret betydning (fx kroner)",
    ],
  formulasTaught: [
      "f(x) = 2x+3",
      "g(x) = x²+7",
      "p(t) = 20t+30 (cykeludlejning: startpris 30 kr., 20 kr./time)",
    ],
  notationTaught: [
      "f(x)",
      "p(t) for en praktisk funktion med en anden variabel end x",
    ],
  calculationMethodsTaught: [
      "erstatte x med den givne værdi overalt i forskriften, sætte negative værdier i parentes, og regne efter regningsarternes hierarki",
      "fortolke en beregnet funktionsværdi i en praktisk sammenhæng (med enhed)",
    ],
  workedExamples: [
      "f(x)=2x+3: f(4) = 2·4+3 = 11",
      "f(x)=2x+3: f(-3) = 2·(-3)+3 = -3",
      "g(x)=x²+7: g(-2) = (-2)²+7 = 11",
      "p(t)=20t+30: p(3) = 20·3+30 = 90 kr. (cykeludlejning i 3 timer)",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-03 (funktionsnotation)",
      "regningsarternes hierarki (HF-MAT-C-01-05)",
    ],
  excludedConcepts: [
      "aflæsning af funktionsværdier på en graf — HF-MAT-C-09-08",
    ],
  expectedAbilities: [
      "beregne en funktionsværdi for en given lineær eller andengradsforskrift, inklusive negative input",
      "fortolke en beregnet funktionsværdi i en praktisk sammenhæng",
    ],
  compatibleFamilyIds: [
      "function-values.evaluate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_05);

export default context_hf_mat_c_09_05;
