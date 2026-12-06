import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-17 ("Beregning af vinkler med
 * invers tangens") — `triangle-trig.inverse-tan.v1`, mirroring
 * HF-MAT-C-17-15/16's own shape. Deliberately includes the manuscript's
 * own named "stigning i procent er ikke graden" misconception.
 */
const hfMatC1717Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-17",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme en ukendt vinkel ud fra forholdet mellem den modstående og den hosliggende katete. Eleven skal kunne anvende invers tangens og angive resultatet i grader.",
  definitions: ["v = tan⁻¹(modstående/hosliggende) — invers tangens (arctan)"],
  conceptsIntroduced: [
    "en stigning på fx 25 % (forholdet 0,25 mellem lodret og vandret afstand) betyder IKKE en vinkel på 25° — vinklen findes med invers tangens: tan⁻¹(0,25)≈14,0°",
    "tangens (og dermed forholdet) kan være større end 1 uden at vinklen bliver uskarp — tan⁻¹(2)≈63,4° er stadig en spids vinkel",
  ],
  formulasTaught: ["v = tan⁻¹(modstående katete / hosliggende katete)"],
  notationTaught: ["tan⁻¹ eller arctan for invers tangens"],
  calculationMethodsTaught: ["beregne forholdet modstående/hosliggende, og bruge invers tangens (i gradtilstand) til at finde vinklen"],
  workedExamples: ["modstående=5, hosliggende=20 → tan(v)=0,25 → v≈14,0°", "modstående=8, hosliggende=8 → tan(v)=1 → v=45°", "modstående=16, hosliggende=8 → tan(v)=2 → v≈63,4°"],
  prerequisiteConcepts: ["HF-MAT-C-17-09 (tangens)", "HF-MAT-C-17-15/16 (invers sinus/cosinus, samme metode)"],
  excludedConcepts: ["invers sinus/cosinus — HF-MAT-C-17-15/16"],
  expectedAbilities: ["beregne forholdet modstående/hosliggende og bruge invers tangens til at finde den spidse vinkel i grader", "forklare, at en procentuel stigning ikke er det samme tal som hældningsvinklen i grader"],
  compatibleFamilyIds: ["triangle-trig.inverse-tan.v1"],
};

lessonContextSchema.parse(hfMatC1717Context);

export default hfMatC1717Context;
