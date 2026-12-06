import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-12 ("Beregning af sidelængder
 * med sinus") — `triangle-trig.compute-side-sin.v1` is the isolated
 * "apply sinus" calculation skill (the function is already given/
 * chosen), distinct from HF-MAT-C-17-07's own full identify->choose->
 * calculate flow. Reuses `solveTriangleTask` from the shared validation
 * module for the actual arithmetic. Both manuscript directions
 * (multiply for the opposite leg, divide for the hypotenuse) are the
 * family's own two templates.
 */
const hfMatC1712Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende sinus til at beregne enten den modstående katete eller hypotenusen, når en vinkel og én sidelængde er kendt. Eleven skal kunne opstille formlen, isolere den ubekendte og gennemføre beregningen.",
  definitions: [],
  conceptsIntroduced: [
    "søges den modstående katete (tælleren i sin(A)=modstående/hypotenuse): gang hypotenusen med sin(A)",
    "søges hypotenusen (nævneren): divider den modstående katete med sin(A)",
    "kontrol: hypotenusen skal altid være den LÆNGSTE side — giver udregningen en hypotenuse kortere end kateten, er noget regnet forkert (fx ganget i stedet for divideret)",
  ],
  formulasTaught: ["sin(A) = modstående katete / hypotenuse"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne den modstående katete: hypotenuse · sin(A)", "beregne hypotenusen: modstående katete / sin(A)"],
  workedExamples: ["A=30°, c=24 cm → a=12 cm", "A=30°, a=7 cm → c=14 cm", "A med sin(A)=0,8, a=8 m → c=10 m"],
  prerequisiteConcepts: ["HF-MAT-C-17-07 (sinus)", "HF-MAT-C-17-11 (hvornår man vælger sinus)"],
  excludedConcepts: ["cosinus/tangens — HF-MAT-C-17-13/14"],
  expectedAbilities: ["beregne den modstående katete eller hypotenusen med sinus, ud fra hvilken af de to er ukendt"],
  compatibleFamilyIds: ["triangle-trig.compute-side-sin.v1"],
};

lessonContextSchema.parse(hfMatC1712Context);

export default hfMatC1712Context;
