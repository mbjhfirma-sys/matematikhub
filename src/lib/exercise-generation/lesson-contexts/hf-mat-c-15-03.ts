import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-15-03 ("Skalafaktor", chapter
 * "Ensvinklede trekanter") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet.
 */
const context_hf_mat_c_15_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-15-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå skalafaktoren som forholdet mellem tilsvarende sidelængder i to ensvinklede trekanter. Eleven skal kunne anvende k=a1/a og forstå, hvornår skalafaktoren beskriver en forstørrelse eller en formindskelse.",
  definitions: [
    "skalafaktoren k er forholdet mellem en sidelængde i den trekant, man går TIL, og den tilsvarende sidelængde i den trekant, man går FRA: k = a1/a",
    "k>1 er en forstørrelse; 0<k<1 er en formindskelse; k=1 betyder samme størrelse",
  ],
  conceptsIntroduced: [
    "rækkefølgen betyder noget: længden i trekanten man går TIL står i tælleren (øverst), længden i trekanten man går FRA står i nævneren (nederst)",
    "skalafaktoren har ingen måleenhed (cm divideret med cm giver et rent forholdstal) — men begge længder skal stå i SAMME enhed først",
    "den omvendte vej (fra den store til den lille) giver den omvendte skalafaktor (1/k) — fx er 0,4 den omvendte faktor af 2,5",
    "k skal altid være positiv, fordi sidelængder altid er positive",
  ],
  formulasTaught: ["k = a1/a (skalafaktor fra en trekant til en anden)"],
  notationTaught: ["k for skalafaktoren"],
  calculationMethodsTaught: ["beregne skalafaktoren k fra to tilsvarende, kendte sidelængder", "afgøre, om en given skalafaktor beskriver en forstørrelse eller formindskelse"],
  workedExamples: [
    "a=4 cm (lille), a1=10 cm (stor): k=10/4=2,5 — en forstørrelse",
    "samme trekanter, modsat vej: k=4/10=0,4 — den omvendte skalafaktor",
    "8 cm bliver til 12 cm: k=12/8=1,5",
  ],
  prerequisiteConcepts: ["HF-MAT-C-15-02 (tilsvarende sider)"],
  excludedConcepts: ["beregning af en ukendt sidelængde ud fra k — HF-MAT-C-15-04"],
  expectedAbilities: ["beregne skalafaktoren k fra to tilsvarende sidelængder, i den rigtige rækkefølge", "afgøre, om en given skalafaktor er en forstørrelse eller en formindskelse"],
  compatibleFamilyIds: ["similar-triangles.scale-factor.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_15_03);

export default context_hf_mat_c_15_03;
