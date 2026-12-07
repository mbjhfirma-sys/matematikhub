import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-02 ("Brug af formelsamlingen",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne orientere sig i den officielle formelsamling, finde relevante formler, forstå deres notation og vælge den korrekte formel til en opgave. Eleven skal kunne identificere kendte og ukendte størrelser og være opmærksom på formlernes forudsætninger.",
  definitions: [
      "formelsamling: den centralt udmeldte samling af formler, eleven må bruge som hjælpemiddel ved eksamen",
    ],
  conceptsIntroduced: [
      "find først ud af, hvad opgaven giver (kendte størrelser) og hvad den søger (den ukendte)",
      "slå op i det relevante afsnit (f.eks. geometri eller procent- og rentesregning) for at finde en formel, der passer",
      "en formel har forudsætninger — f.eks. gælder Pythagoras kun i en retvinklet trekant",
      "formelsamlingen viser ikke nødvendigvis alle forudsætninger ved hver formel — eleven skal selv vurdere, om modellen passer til situationen",
    ],
  formulasTaught: [
      "a² + b² = c² (Pythagoras, kun retvinklet trekant)",
      "S = B·(1 + r) (slutværdi ved procentvis ændring)",
    ],
  notationTaught: [
      "a, b, c for sider i en retvinklet trekant",
      "B (begyndelsesværdi), r (vækstrate som decimaltal), S (slutværdi)",
    ],
  calculationMethodsTaught: [
      "identificere kendte/ukendte størrelser, vælge korrekt formel, indsætte og beregne",
    ],
  workedExamples: [
      "retvinklet trekant med kateter 9 og 12: 9² + 12² = 81 + 144 = 225, c = √225 = 15 cm",
      "vare til 400 kr. stiger 10%: r = 0,10, S = 400·1,10 = 440 kr.",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-16 (Pythagoras)",
      "HF-MAT-C-07/08 (procent- og rentesregning)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "finde og vælge en relevant formel i formelsamlingen og begrunde valget ud fra opgavens kendte og ukendte størrelser",
    ],
  compatibleFamilyIds: [
      "right-triangle.compute-hypotenuse.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_02);

export default context_hf_mat_c_23_02;
