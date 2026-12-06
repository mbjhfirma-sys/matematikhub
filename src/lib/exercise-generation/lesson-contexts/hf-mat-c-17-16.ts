import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-16 ("Beregning af vinkler med
 * invers cosinus") — `triangle-trig.inverse-cos.v1`, mirroring
 * HF-MAT-C-17-15's own shape.
 */
const hfMatC1716Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-16",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme en ukendt vinkel ud fra forholdet mellem den hosliggende katete og hypotenusen. Eleven skal kunne anvende invers cosinus og forstå, hvordan den findes i et digitalt matematikværktøj.",
  definitions: ["A = cos⁻¹(hosliggende/hypotenuse) — invers cosinus (arccos)"],
  conceptsIntroduced: [
    "cos⁻¹ betyder den omvendte funktion, ikke 1/cos",
    "bruger man ved en fejl invers SINUS på det samme forhold, får man i stedet trekantens ANDEN spidse vinkel, ikke den søgte",
    "en hosliggende katete tæt på hypotenusens egen længde (forhold tæt på 1) giver en LILLE vinkel",
  ],
  formulasTaught: ["A = cos⁻¹(hosliggende katete / hypotenuse)"],
  notationTaught: ["cos⁻¹ eller arccos for invers cosinus"],
  calculationMethodsTaught: ["beregne forholdet hosliggende/hypotenuse, og bruge invers cosinus (i gradtilstand) til at finde vinklen"],
  workedExamples: ["hosliggende=12, hypotenuse=13 → cos(A)=12/13≈0,923 → A≈22,6°", "hosliggende=9, hypotenuse=18 → cos(A)=0,5 → A=60°"],
  prerequisiteConcepts: ["HF-MAT-C-17-08 (cosinus)", "HF-MAT-C-17-15 (invers sinus, samme metode)"],
  excludedConcepts: ["invers sinus/tangens — HF-MAT-C-17-15/17"],
  expectedAbilities: ["beregne forholdet hosliggende/hypotenuse og bruge invers cosinus til at finde den spidse vinkel i grader"],
  compatibleFamilyIds: ["triangle-trig.inverse-cos.v1"],
};

lessonContextSchema.parse(hfMatC1716Context);

export default hfMatC1716Context;
