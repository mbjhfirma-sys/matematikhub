import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-15 ("Beregning af vinkler med
 * invers sinus") — `triangle-trig.inverse-sin.v1`. Deliberately
 * includes the manuscript's own explicit warning (sin⁻¹ is NOT 1/sin)
 * as a dedicated misconception hook.
 */
const hfMatC1715Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå invers sinus som den omvendte operation til sinus på det relevante vinkelinterval. Eleven skal kunne løse ligninger som sin(A)=0,8 ved hjælp af sin⁻¹ og forstå, at notationen her ikke betyder den reciprokke værdi.",
  definitions: ["A = sin⁻¹(modstående/hypotenuse) — invers sinus (arcsin) finder vinklen fra et kendt sinusforhold"],
  conceptsIntroduced: [
    "sin⁻¹ (arcsin) betyder den OMVENDTE funktion, ikke 1/sin — sin⁻¹(0,8)≈53,13°, mens 1/0,8=1,25 (slet ikke en vinkel)",
    "forholdet (modstående/hypotenuse) skal være mellem 0 og 1 for en spids vinkel — er det større end 1, er siderne sandsynligvis forvekslet",
    "når man finder den ene spidse vinkel, følger den anden automatisk af 90° minus den første",
  ],
  formulasTaught: ["A = sin⁻¹(modstående katete / hypotenuse)"],
  notationTaught: ["sin⁻¹ eller arcsin for invers sinus"],
  calculationMethodsTaught: ["beregne forholdet modstående/hypotenuse, og bruge invers sinus (i gradtilstand) til at finde vinklen"],
  workedExamples: ["modstående=8, hypotenuse=10 → sin(A)=0,8 → A≈53,1°", "modstående=6, hypotenuse=12 → sin(A)=0,5 → A=30°", "modstående=3, hypotenuse=5 → sin(A)=0,6 → A≈36,87°"],
  prerequisiteConcepts: ["HF-MAT-C-17-07 (sinus)", "HF-MAT-C-17-12 (sidelængder med sinus)"],
  excludedConcepts: ["invers cosinus/tangens — HF-MAT-C-17-16/17"],
  expectedAbilities: ["beregne forholdet modstående/hypotenuse og bruge invers sinus til at finde den spidse vinkel i grader"],
  compatibleFamilyIds: ["triangle-trig.inverse-sin.v1"],
};

lessonContextSchema.parse(hfMatC1715Context);

export default hfMatC1715Context;
