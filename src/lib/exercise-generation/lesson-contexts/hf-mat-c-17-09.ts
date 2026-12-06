import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-09 ("Tangens i en retvinklet
 * trekant") — mirrors HF-MAT-C-17-07/17-08's own context shape,
 * restricted to tangens. Reuses `src/lib/validation/triangle-task.ts`
 * directly (no hypotenuse involved at all for tangens — its own
 * `NUMERATOR_ROLE`/`DENOMINATOR_ROLE` maps already encode this: tan
 * connects opposite/adjacent only).
 */
const hfMatC1709Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå og kunne anvende sammenhængen tan(A) = modstående katete / hosliggende katete. Eleven skal kunne anvende tangens til at beregne sidelængder, når der arbejdes med trekantens to kateter.",
  definitions: ["tangens til en spids vinkel A i en retvinklet trekant er forholdet mellem den modstående og den hosliggende katete — hypotenusen er IKKE involveret"],
  conceptsIntroduced: [
    "tangens forbinder kun de to kateter, aldrig hypotenusen",
    "tangens kan være større end 1 (når den modstående katete er længere end den hosliggende) — det er stadig en gyldig spids vinkel",
    "ved 45° er de to kateter lige lange, så tangens til 45°=1",
  ],
  formulasTaught: ["tan(A) = modstående katete / hosliggende katete"],
  notationTaught: [],
  calculationMethodsTaught: ["isolere den ukendte katete ved at gange eller dividere begge sider af ligningen med den kendte katete"],
  workedExamples: ["A = 45°, hosliggende = 12 m → modstående h = 12 m (lige lange kateter)", "A ≈ 36,87°, hosliggende = 20 m → modstående ≈ 15 m (tan ≈ 0,75)", "Selvtjek: hosliggende = 8 cm, A = 45° → modstående = 8 cm"],
  prerequisiteConcepts: ["HF-MAT-C-17-07 (sinus)", "HF-MAT-C-17-08 (cosinus)"],
  excludedConcepts: ["beregning med en generel (ikke-retvinklet) trekant"],
  expectedAbilities: ["identificere de to kateter (modstående/hosliggende) for en given vinkel", "opstille og løse tan(A) = modstående/hosliggende for en ukendt katete"],
  compatibleFamilyIds: ["triangle-task.tan.right-triangle.v1"],
};

lessonContextSchema.parse(hfMatC1709Context);

export default hfMatC1709Context;
