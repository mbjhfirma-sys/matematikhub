import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-14 ("Beregning af sidelængder
 * med tangens") — `triangle-trig.compute-side-tan.v1`, mirroring
 * HF-MAT-C-17-12/13's own shape, restricted to tangens (no hypotenuse
 * at all). Deliberately includes the manuscript's own named
 * misconception (multiplying by tan when the OPPOSITE leg is known but
 * the ADJACENT one is sought — should divide) as a dedicated
 * misconception hook.
 */
const hfMatC1714Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende tangens til at beregne en ukendt katete, når den anden katete og en spids vinkel er kendt. Eleven skal kunne isolere både tæller og nævner i den trigonometriske formel.",
  definitions: [],
  conceptsIntroduced: [
    "søges den modstående katete (tælleren i tan(A)=modstående/hosliggende): gang den hosliggende katete med tan(A)",
    "søges den hosliggende katete (nævneren): divider den modstående katete med tan(A)",
    "en typisk fejl er at GANGE, når man søger nævneren, i stedet for at DIVIDERE — kontrol ved at genudregne forholdet afslører fejlen",
  ],
  formulasTaught: ["tan(A) = modstående katete / hosliggende katete"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne den modstående katete: hosliggende katete · tan(A)", "beregne den hosliggende katete: modstående katete / tan(A)"],
  workedExamples: ["A=45°, b=9 cm → a=9 cm", "tan(A)=0,75, b=20 m → a=15 m", "tan(A)=0,75, a=6 cm → b=8 cm"],
  prerequisiteConcepts: ["HF-MAT-C-17-09 (tangens)", "HF-MAT-C-17-12/13 (samme metode med sinus/cosinus)"],
  excludedConcepts: ["sinus/cosinus — HF-MAT-C-17-12/13"],
  expectedAbilities: ["beregne den modstående eller den hosliggende katete med tangens, ud fra hvilken af de to er ukendt"],
  compatibleFamilyIds: ["triangle-trig.compute-side-tan.v1"],
};

lessonContextSchema.parse(hfMatC1714Context);

export default hfMatC1714Context;
