import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-06 ("Ligninger med flere
 * regnetrin") — built directly from its real manuscript
 * (`tools/data/hf-matematik-c-287.json`). `sourceStatus: "manuscript_
 * aligned"`: no video has been recorded or verified for this lesson.
 *
 * The manuscript teaches `ax + b = c` solved in exactly two moves: remove
 * the additive constant first, then divide by the coefficient — explicitly
 * contrasting this with dividing first ("det ville give en brøk og mere
 * regnearbejde"). It covers positive and negative `b` and a negative `a`
 * example (`20 − 2x = 8`), but never x on both sides, never parentheses,
 * never fractions — those are explicitly later lessons (HF-MAT-C-05-07/08/09,
 * already built this session). `excludedConcepts` below is enforced in code
 * by `families/linear-equation.ts`'s own `validateParams`, not just noted
 * here.
 */
const hfMatC0506Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne løse førstegradsligninger, hvor flere ligningsregler skal anvendes efter hinanden (fx 3x+7=22: først trække 7 fra på begge sider, derefter dividere med 3), og kunne dokumentere hvert trin.",
  definitions: ["en ligning med flere regnetrin løses i en fast rækkefølge: konstant led fjernes før der divideres med koefficienten"],
  conceptsIntroduced: [
    "løsning af en ligning på formen ax + b = c med flere regnetrin",
    "rækkefølgen: fjern det konstante led først, divider med koefficienten bagefter",
    "kontrol af løsningen ved at indsætte den i den oprindelige ligning",
  ],
  formulasTaught: ["ax + b = c"],
  notationTaught: ["samme regneoperation skal udføres på begge sider af lighedstegnet", "fortegnet hører med til koefficienten"],
  calculationMethodsTaught: [
    "trække/lægge det konstante led fra/til på begge sider først",
    "dividere begge sider med koefficienten foran x bagefter",
    "skrive hver mellemregning på sin egen linje",
  ],
  workedExamples: [
    "3x + 7 = 22 → x = 5",
    "4x − 6 = 10 → x = 4",
    "20 − 2x = 8 → x = 6 (negativ koefficient)",
  ],
  prerequisiteConcepts: ["grundlæggende ligningsregler (samme regneoperation på begge sider)", "regning med negative tal"],
  excludedConcepts: [
    "x på begge sider af lighedstegnet — en senere lektion (HF-MAT-C-05-07)",
    "parenteser i ligningen — en senere lektion (HF-MAT-C-05-08)",
    "ligninger med brøker — en senere lektion (HF-MAT-C-05-09)",
  ],
  expectedAbilities: [
    "løse ax + b = c i den rigtige rækkefølge (konstant først, koefficient bagefter)",
    "dokumentere hvert trin og kontrollere løsningen",
  ],
  compatibleFamilyIds: ["linear-equation.two-step.v1"],
};

lessonContextSchema.parse(hfMatC0506Context);

export default hfMatC0506Context;
