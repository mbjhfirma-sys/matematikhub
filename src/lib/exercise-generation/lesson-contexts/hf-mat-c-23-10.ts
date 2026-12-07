import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-10 ("Korrekt skriftlig matematikbesvarelse",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opbygge en matematisk besvarelse med præsentation, dokumentation, relevante figurer og en tydelig konklusion. Eleven skal kunne vise mellemregninger, anvende korrekte symboler og angive resultater med relevante måleenheder.",
  definitions: [],
  conceptsIntroduced: [
      "en god besvarelse viser de kendte oplysninger, vælger og angiver en metode/formel, dokumenterer mellemregningen, og svarer tydeligt på spørgsmålet med enhed",
      "brug lighedstegn ved eksakte beregninger, og tilnærmelsestegn ved afrundede værdier",
      "dokumentationstypen afhænger af opgaven: en skitse ved geometri, en model og et punktplot ved regression",
      "en besvarelse behøver ikke være lang — kun vise de nødvendige trin, ikke gentage hele opgaveteksten",
    ],
  formulasTaught: [
      "S = B·(1 + r)",
    ],
  notationTaught: [
      "= ved eksakt værdi, ≈ ved afrundet værdi",
    ],
  calculationMethodsTaught: [
      "opbygge en fuld besvarelse: angive kendte størrelser, vælge formel, indsætte og beregne, og konkludere med enhed",
    ],
  workedExamples: [
      "vare til 800 kr. sættes ned 15%: B=800, r=−0,15, S=800·0,85=680 kr.; kontrol: 15% af 800 = 120, 800−120=680",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-07/08 (procent- og rentesregning)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "skrive en fuldt dokumenteret skriftlig besvarelse med metode, mellemregning, korrekte symboler og en tydelig konklusion med enhed",
    ],
  compatibleFamilyIds: [
      "percentage-change.apply-factor.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_10);

export default context_hf_mat_c_23_10;
