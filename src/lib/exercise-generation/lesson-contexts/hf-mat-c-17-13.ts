import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-13 ("Beregning af sidelængder
 * med cosinus") — `triangle-trig.compute-side-cos.v1`, mirroring
 * HF-MAT-C-17-12's own shape exactly, restricted to cosinus.
 */
const hfMatC1713Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende cosinus til at beregne den hosliggende katete eller hypotenusen. Eleven skal kunne vælge den korrekte formelomskrivning afhængigt af, hvilken side der er ukendt.",
  definitions: [],
  conceptsIntroduced: [
    "søges den hosliggende katete: gang hypotenusen med cos(A)",
    "søges hypotenusen: divider den hosliggende katete med cos(A)",
    "afrund først det endelige svar — ikke mellemresultater, så man ikke ophober afrundingsfejl",
  ],
  formulasTaught: ["cos(A) = hosliggende katete / hypotenuse"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne den hosliggende katete: hypotenuse · cos(A)", "beregne hypotenusen: hosliggende katete / cos(A)"],
  workedExamples: ["A=60°, c=8 m → b=4 m", "A=60°, b=6 m → c=12 m", "cos(A)=0,8, c=15 cm → b=12 cm"],
  prerequisiteConcepts: ["HF-MAT-C-17-08 (cosinus)", "HF-MAT-C-17-12 (samme metode med sinus)"],
  excludedConcepts: ["sinus/tangens — HF-MAT-C-17-12/14"],
  expectedAbilities: ["beregne den hosliggende katete eller hypotenusen med cosinus, ud fra hvilken af de to er ukendt"],
  compatibleFamilyIds: ["triangle-trig.compute-side-cos.v1"],
};

lessonContextSchema.parse(hfMatC1713Context);

export default hfMatC1713Context;
