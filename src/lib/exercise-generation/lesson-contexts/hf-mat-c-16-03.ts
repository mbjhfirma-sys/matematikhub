import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-16-03 ("Bevis for Pythagoras'
 * sætning", chapter "Retvinklede trekanter og Pythagoras") — extracted
 * from its real manuscript (tools/data/hf-matematik-c-287.json, videoId
 * === catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. A genuine PROOF-walkthrough lesson
 * (area-rearrangement argument, both the "square-in-a-square" and the
 * "two rectangles" layouts) — content-only, same honest treatment as
 * HF-MAT-C-09-02/13-13/14-06. `compatibleFamilyIds` names
 * `right-triangle.verify-pythagoras.v1` (HF-MAT-C-16-02) — the
 * computational skill this proof justifies, not a dynamic mechanism for
 * the proof itself (no family/activity in this codebase visualizes an
 * area-rearrangement proof, and building one bespoke interactive
 * animation for a single lesson would be disproportionate engineering).
 */
const context_hf_mat_c_16_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-16-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne følge og forklare et geometrisk bevis for Pythagoras' sætning. Eleven skal eksempelvis kunne forstå en arealmodel, hvor fire ens retvinklede trekanter omplaceres inden for et kvadrat, så sammenhængen mellem kateternes og hypotenusens kvadrater bliver tydelig.",
  definitions: [],
  conceptsIntroduced: [
    "fire ens retvinklede trekanter (kateter a,b, hypotenuse c) lægges i hjørnerne af et stort kvadrat med sidelængde a+b — midterfiguren er et kvadrat med sidelængde c (fordi midterfigurens vinkler er 90°: de to spidse trekant-vinkler plus midterfigurens egen vinkel udfylder en lige vinkel, 180°, og de spidse vinkler giver 90° tilsammen)",
    "det store kvadrats areal, (a+b)², kan udtrykkes på to måder: som a²+2ab+b² (udregnet direkte) ELLER som arealet af de 4 trekanter (4·½ab=2ab) plus midterkvadratet (c²) — da begge beskriver samme areal, giver a²+2ab+b²=2ab+c², og efter at trække 2ab fra begge sider: a²+b²=c²",
    "en alternativ omplacering (de 4 trekanter parvis i to rektangler i modsatte hjørner) efterlader et kvadrat a² og et kvadrat b² som fri plads — samme frie areal som et kvadrat c² i den første opstilling, hvilket igen viser a²+b²=c²",
    "beviset er GENERELT: det bruger bogstaverne a, b, c for en VILKÅRLIG retvinklet trekant, ikke blot de konkrete tal 3, 4, 5 — et taleksempel (selv et korrekt et) beviser ikke reglen for alle trekanter, kun beviset med bogstaver gør",
  ],
  formulasTaught: ["(a+b)² = a² + 2ab + b²", "a² + b² = c²"],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: [
    "4 trekanter (3,4,5): stort kvadrat 7×7=49; 4 trekanter tilsammen 4·6=24; midterkvadrat 49−24=25=5² — bekræfter hypotenusen er 5",
    "generelt: stort kvadrat (a+b)²=a²+2ab+b²; 4 trekanter 2ab; midterkvadrat c²; a²+2ab+b²=2ab+c² ⟹ a²+b²=c²",
  ],
  prerequisiteConcepts: ["HF-MAT-C-16-02 (a²+b²=c²)", "HF-MAT-C-14-08 (trekantens areal)", "HF-MAT-C-04 (parentesopløsning, (a+b)²)"],
  excludedConcepts: [],
  expectedAbilities: ["forklare med egne ord, hvorfor arealmodellen (fire trekanter i et kvadrat) beviser a²+b²=c² for EN VILKÅRLIG retvinklet trekant, ikke kun for et konkret taleksempel"],
  compatibleFamilyIds: ["right-triangle.verify-pythagoras.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_16_03);

export default context_hf_mat_c_16_03;
