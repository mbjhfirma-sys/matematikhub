import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-07 ("Matematisk modellering trin for trin",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bevæge sig fra en praktisk problemstilling til en matematisk model, gennemføre en matematisk behandling og omsætte resultatet til en forklaring i den oprindelige sammenhæng. Eleven skal kunne reflektere over modellens antagelser og anvendelighed.",
  definitions: [
      "matematisk model: en forenklet beskrivelse af en virkelig situation, bygget på valgte variable og antagelser",
    ],
  conceptsIntroduced: [
      "modelleringsprocessen: vælg variable, opstil modellen, løs problemet i modellen, kontrollér, og fortolk resultatet i den oprindelige sammenhæng",
      "en model har en gyldighedsgrænse — uden for den kan modellen give meningsløse resultater (f.eks. negativ vandmængde)",
      "en konstant hastighed/ændring er en antagelse, ikke en garanti — virkeligheden kan afvige, og det bør man forholde sig til",
    ],
  formulasTaught: [
      "f(x) = B + a·x for en lineær model med begyndelsesværdi B og konstant ændring a pr. tidsenhed",
    ],
  notationTaught: [
      "x for tid, f(x) for den modellerede størrelse",
    ],
  calculationMethodsTaught: [
      "opstille en lineær model fra en begyndelsesværdi og en konstant ændringsrate, løse for x ved en given funktionsværdi, og bestemme modellens gyldighedsinterval",
    ],
  workedExamples: [
      "vandbeholder: 120 liter, udløb 5 l/min: f(x) = 120 − 5x; f(x)=45 ⟺ x=15 min; model gælder for 0 ≤ x ≤ 24 (f(x)=0 ved x=24)",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-10 (lineære funktioner)",
      "HF-MAT-C-13 (regression og matematisk modellering)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "gennemføre hele modelleringsprocessen: opstille en lineær model, løse den, og vurdere og begrunde modellens gyldighedsområde",
    ],
  compatibleFamilyIds: [
      "linear-equation.word-problem.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_07);

export default context_hf_mat_c_23_07;
