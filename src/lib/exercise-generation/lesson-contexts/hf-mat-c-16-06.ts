import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-16-06 ("Pythagoras i sammensatte
 * figurer", chapter "Retvinklede trekanter og Pythagoras") — extracted
 * from its real manuscript (tools/data/hf-matematik-c-287.json, videoId
 * === catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `right-triangle.composite-
 * figures.v1` reproduces the manuscript's own box-diagonal example
 * exactly (apply Pythagoras TWICE: the bottom-face diagonal first, then
 * that diagonal with the height) — the genuinely new skill here, versus
 * HF-MAT-C-16-04's single application.
 */
const context_hf_mat_c_16_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-16-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne identificere retvinklede trekanter i større geometriske figurer. Eleven skal kunne anvende Pythagoras flere gange, eksempelvis ved beregning af en diagonal, en ukendt sidelængde eller en afstand i en sammensat figur.",
  definitions: [],
  conceptsIntroduced: [
    "en sammensat figur (fx en kasse) skal opdeles i FLERE retvinklede trekanter — man indsætter ikke alle tre mål i Pythagoras på én gang",
    "en rumdiagonal i en kasse findes i to trin: (1) find diagonalen i bundens rektangel (d=√(længde²+bredde²)), (2) brug DENNE diagonal som den ene katete i en ny retvinklet trekant sammen med højden (L=√(d²+højde²)) — den lodrette kant står vinkelret på bundens diagonal, fordi den står vinkelret på HELE bunden",
    "resultatet fra det første trin skal være beregnet, FØR det kan bruges som en kendt side i det andet trin",
    "det kombinerede resultat er det samme som at bruge alle tre mål direkte i den rumlige afstandsformel L=√(længde²+bredde²+højde²), fordi d²=længde²+bredde² indsat i L²=d²+højde² netop giver L²=længde²+bredde²+højde²",
  ],
  formulasTaught: ["d = √(længde²+bredde²) (bundens diagonal)", "L = √(d²+højde²) (rumdiagonalen, via den allerede fundne d)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne en rumdiagonal i en kasseformet figur ved at anvende Pythagoras to gange: først på bundens to sider, så på den fundne diagonal og højden"],
  workedExamples: [
    "kasse 4×3×12 meter: bundens diagonal d=√(4²+3²)=√25=5 m; rumdiagonal L=√(5²+12²)=√169=13 m",
    "kontrol: L=√(4²+3²+12²)=√(16+9+144)=√169=13 — samme svar direkte fra alle tre mål",
  ],
  prerequisiteConcepts: ["HF-MAT-C-16-04 (c=√(a²+b²))"],
  excludedConcepts: ["navngivne praktiske situationer (stiger, plader) — HF-MAT-C-16-07"],
  expectedAbilities: ["beregne en rumdiagonal i en kasseformet figur ved at anvende Pythagoras to gange i rækkefølge"],
  compatibleFamilyIds: ["right-triangle.composite-figures.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_16_06);

export default context_hf_mat_c_16_06;
