import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-04 ("Matematiske ræsonnementer",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne følge og gennemføre enkle matematiske ræsonnementer. Eleven skal kunne forklare, hvordan forskellige udsagn og beregninger hænger logisk sammen, og begrunde, hvorfor en bestemt konklusion følger af de givne oplysninger.",
  definitions: [
      "ræsonnement: en række logiske trin, hvor hvert trin har en begrundelse, så konklusionen følger af det foregående, ikke blot påstås",
    ],
  conceptsIntroduced: [
      "et ræsonnement bygger på oplysninger og kendte regler i en række begrundede trin",
      "fra ensvinklede trekanter: tilsvarende sider har et konstant forhold (skalafaktoren), som kan bruges til at udlede en ukendt side",
      "fra lineære funktioner: en generel algebraisk omskrivning (f.eks. 3(x+1) = 3x+3) kan forklare, hvorfor funktionsværdien altid ændrer sig med hældningen, når x øges med 1 — ikke kun i ét eksempel",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "opbygge et ræsonnement i begrundede trin fra given information til en konklusion",
    ],
  workedExamples: [
      "ensvinklede trekanter, tilsvarende sider 4 og 8 cm giver skalafaktor 2; en anden side på 6 cm i den lille trekant giver 2·6 = 12 cm i den store",
      "f(x) = 3x + 5: f(2) = 11, f(3) = 14, forskel 3 = hældningskoefficienten; generelt: 3(x+1)+5 = 3x+3+5, så funktionsværdien stiger altid 3, når x stiger 1",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-15 (ensvinklede trekanter)",
      "HF-MAT-C-10 (lineære funktioner)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "forklare et matematisk ræsonnement i begrundede trin, fra givne oplysninger og en kendt regel til en konklusion",
    ],
  compatibleFamilyIds: [
      "similar-triangles.scale-perimeter-area.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_04);

export default context_hf_mat_c_23_04;
