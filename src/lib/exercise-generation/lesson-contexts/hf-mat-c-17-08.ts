import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-08 ("Cosinus i en retvinklet
 * trekant") — mirrors HF-MAT-C-17-07's own context shape exactly (same
 * `triangle-task.*.right-triangle.v1` family pattern), restricted to
 * cosinus. Reuses `src/lib/validation/triangle-task.ts` directly — that
 * module's `correctRelationship`/`solveTriangleTask` already generalize
 * across sin/cos/tan (confirmed by reading it before writing this),
 * confirmed by the `GeneratedTriangleExercise` widget's own
 * `RELATIONSHIP_OPTIONS` already listing all three — only a new,
 * cos-restricted FAMILY was needed, not new math.
 */
const hfMatC1708Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå og kunne anvende sammenhængen cos(A) = hosliggende katete / hypotenuse. Eleven skal kunne identificere de relevante sider og anvende cosinus til beregning af ukendte størrelser.",
  definitions: ["cosinus til en spids vinkel A i en retvinklet trekant er forholdet mellem den hosliggende katete og hypotenusen"],
  conceptsIntroduced: [
    "cosinus til en spids vinkel i en retvinklet trekant",
    "forholdet mellem den hosliggende katete og hypotenusen",
    "en mindre vinkel giver en STØRRE cosinusværdi (den hosliggende katete ligger tættere på hypotenusens egen længde)",
  ],
  formulasTaught: ["cos(A) = hosliggende katete / hypotenuse"],
  notationTaught: ["lille c for hypotenusens længde — ikke at forveksle med hjørnet C"],
  calculationMethodsTaught: ["isolere den ukendte sidelængde ved at gange eller dividere begge sider af ligningen med hypotenusen"],
  workedExamples: ["A = 60°, hypotenuse c = 10 cm → hosliggende katete b = 5 cm", "A = 30°, hypotenuse c = 10 cm → b ≈ 8,66 cm", "Selvtjek: hypotenuse = 14 cm, A = 60° → b = 7 cm"],
  prerequisiteConcepts: ["HF-MAT-C-17-07 (sinus i en retvinklet trekant)"],
  excludedConcepts: ["tangens — HF-MAT-C-17-09", "beregning med en generel (ikke-retvinklet) trekant"],
  expectedAbilities: ["identificere hvilken side er den hosliggende katete for en given vinkel", "opstille og løse cos(A) = hosliggende/hypotenuse for den ukendte sidelængde"],
  compatibleFamilyIds: ["triangle-task.cos.right-triangle.v1"],
};

lessonContextSchema.parse(hfMatC1708Context);

export default hfMatC1708Context;
