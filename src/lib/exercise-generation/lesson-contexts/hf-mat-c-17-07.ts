import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-07 ("Sinus i en retvinklet
 * trekant") — master prompt §09's structured lesson context contract,
 * §08's sanctioned fallback ("if videos have not yet been recorded, create
 * manuscript-aligned content records... mark their status explicitly").
 *
 * Every field below is drawn directly from this lesson's own manuscript
 * (`tools/data/hf-matematik-c-287.json`, catalogueCode HF-MAT-C-17-07) —
 * not invented. `sourceStatus: "manuscript_aligned"` is the honest status:
 * no video has been recorded or verified for this lesson, so nothing here
 * claims otherwise. `excludedConcepts` is what keeps the triangle-task
 * generator from drifting into cos/tan territory this specific lesson
 * never teaches (§07, §28, §50) — it's enforced in code by
 * `families/triangle-task.ts`'s own `validateParams`, not just documented
 * here.
 */
const hfMatC1707Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå og kunne anvende sammenhængen sin(A) = modstående katete / hypotenuse, kunne identificere de relevante sider og anvende sinus til at opstille en ligning for en ukendt sidelængde.",
  definitions: ["sinus til en spids vinkel A i en retvinklet trekant er forholdet mellem den modstående katete og hypotenusen"],
  conceptsIntroduced: [
    "sinus til en spids vinkel i en retvinklet trekant",
    "forholdet mellem den modstående katete og hypotenusen",
    "ensvinklede trekanter bevarer samme forholdstal, uanset trekantens størrelse",
  ],
  formulasTaught: ["sin(A) = modstående katete / hypotenuse"],
  notationTaught: [
    "stort bogstav for en vinkel (A), tilhørende lille bogstav for den modstående sidelængde (a)",
    "C som den rette vinkel i trekant ABC",
  ],
  calculationMethodsTaught: [
    "isolere den ukendte sidelængde ved at gange eller dividere begge sider af ligningen med hypotenusen",
    "bruge en lommeregner i gradtilstand til at finde sinusværdien for den opgivne vinkel",
  ],
  workedExamples: [
    "A = 30°, hypotenuse c = 10 cm → modstående katete a = 5 cm",
    "A = 30°, hypotenuse c = 16 cm → a = 8 cm (samme vinkel, større trekant — forholdet er uændret)",
    "A = 60°, hypotenuse c = 10 cm → a ≈ 8,66 cm",
    "Selvtjek fra manuskriptet: A = 30°, hypotenuse c = 12 cm → a = 6 cm",
  ],
  prerequisiteConcepts: ["retvinklede trekanter", "grundlæggende forståelse af en vinkel i grader"],
  excludedConcepts: [
    "cosinus og tangens — introduceres i en senere lektion, ikke her",
    "beregning med en generel (ikke-retvinklet) trekant",
  ],
  expectedAbilities: [
    "identificere hvilken side der er den modstående katete for en given vinkel",
    "opstille og løse sin(A) = modstående/hypotenuse for den ukendte sidelængde",
  ],
  compatibleFamilyIds: ["triangle-task.sin.right-triangle.v1"],
};

// Runtime-validated at module load (§19 "do not allow exercise families to
// omit essential... requirements silently") — a typo or missing field here
// fails loudly at startup, not silently at generation time.
lessonContextSchema.parse(hfMatC1707Context);

export default hfMatC1707Context;
