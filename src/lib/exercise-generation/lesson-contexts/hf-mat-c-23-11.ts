import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-11 ("Skriftlig eksamen – delprøve 1",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_11: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå kravene til den del af eksamen, hvor kun den centralt udmeldte formelsamling må anvendes som hjælpemiddel. Eleven skal kunne løse grundlæggende opgaver med håndregning, grafisk aflæsning, formler, ligningsregler og tydelige mellemregninger.",
  definitions: [],
  conceptsIntroduced: [
      "ifølge læreplanen fra august 2024 og vejledningen fra november 2025 varer den samlede skriftlige prøve tre timer, fordelt på to delprøver på halvanden time hver",
      "på første delprøve må kun den centralt udmeldte, rene formelsamling anvendes — ingen digitale beregnere, CAS eller egne noter",
      "opgaverne løses ved håndregning: ligningsregler, funktionsindsættelse, Pythagoras, og grafisk aflæsning",
      "dokumentér hvert trin tydeligt, så det er klart, at ligningens balance er bevaret, i stedet for blot at angive facit",
    ],
  formulasTaught: [
      "a² + b² = c²",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "løse en lineær ligning i hånden med tydelige mellemregninger, indsætte i en funktion, og bruge Pythagoras uden digitale hjælpemidler",
    ],
  workedExamples: [
      "4x − 5 = 19 ⟺ x = 6",
      "f(x)=3x+2, f(4)=14",
      "retvinklet trekant med kateter 6 og 8: hypotenuse = √(36+64) = √100 = 10",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-05 (lineære ligninger)",
      "HF-MAT-C-16 (Pythagoras)",
    ],
  excludedConcepts: [
      "digitale værktøjer og CAS — hører til delprøve 2 (HF-MAT-C-23-12)",
    ],
  expectedAbilities: [
      "løse grundlæggende opgaver i hånden med den rene formelsamling som eneste hjælpemiddel og dokumentere løsningen tydeligt",
    ],
  compatibleFamilyIds: [
      "right-triangle.compute-hypotenuse.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_11);

export default context_hf_mat_c_23_11;
