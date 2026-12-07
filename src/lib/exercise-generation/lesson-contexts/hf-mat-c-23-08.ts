import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-08 ("Brug af CAS-værktøjer",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende et CAS-værktøj til ligningsløsning, numeriske beregninger og symbolmanipulation. Eleven skal forstå, hvordan matematiske problemer indtastes korrekt, og kunne kontrollere og dokumentere de fremkomne løsninger.",
  definitions: [
      "CAS (Computer Algebra System): et digitalt værktøj, der kan arbejde med matematiske symboler, løse ligninger med bogstaver og omskrive algebraiske udtryk",
    ],
  conceptsIntroduced: [
      "indtast udtrykket tydeligt og angiv den variabel, man løser med hensyn til (f.eks. en 'solve'-kommando)",
      "accepter ikke et CAS-resultat uden at forstå det — kontrollér altid ved at indsætte løsningen i den oprindelige ligning",
      "et CAS-værktøj kan give et symbolsk svar (f.eks. med logaritmer) eller et numerisk svar ved en ligning med ukendt eksponent",
      "i en besvarelse skal man angive den løste ligning, resultatet med relevant præcision, og den anvendte metode",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "løse en ligning med et CAS-værktøj og kontrollere resultatet ved indsættelse",
    ],
  workedExamples: [
      "3x + 7 = 22: CAS giver x=5; kontrol: 3·5+7=22",
      "2·1,1^x = 4: 1,1^x = 2, x = log(2)/log(1,1) ≈ 7,27",
      "3(2x−4) udvidet med CAS giver 6x−12",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-05 (lineære ligninger)",
      "HF-MAT-C-12 (logaritmer)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "indtaste en ligning korrekt i et CAS-værktøj, tolke og kontrollere resultatet, og dokumentere metoden",
    ],
  compatibleFamilyIds: [
      "logarithm.solve-exponential-equation.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_08);

export default context_hf_mat_c_23_08;
