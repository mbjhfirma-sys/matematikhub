import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-15-04 ("Beregning af ukendte
 * sidelængder", chapter "Ensvinklede trekanter") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `similar-triangles.unknown-side.v1`
 * mirrors the manuscript's own two-step method exactly (first find k
 * from a fully-known pair, THEN apply it to the unknown pair), not a
 * single given-k shortcut — the manuscript explicitly treats finding k
 * first as the whole point ("Vi begynder ikke med at gætte på
 * længden... Vi finder først et par tilsvarende sider, hvor begge mål
 * er kendt").
 */
const context_hf_mat_c_15_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-15-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme ukendte sidelængder i ensvinklede trekanter ved at multiplicere eller dividere med skalafaktoren. Eleven skal kunne anvende metoden korrekt, uanset hvordan trekanterne er placeret.",
  definitions: [],
  conceptsIntroduced: [
    "metoden har to trin: (1) find k fra ET par tilsvarende sider, hvor BEGGE mål allerede er kendt, (2) brug k til at finde den ukendte side i et ANDET par",
    "søges siden i trekanten man går TIL: gang den kendte tilsvarende side med k (fx b1=k·b)",
    "søges siden i trekanten man går FRA: divider den kendte tilsvarende side med k (fx c=c1/k), fordi c1=k·c skal isoleres for c",
    "metoden afhænger af vinklerne (tilsvarende sider), ikke af, hvordan trekanterne er drejet eller placeret på tegningen",
  ],
  formulasTaught: ["b1 = k·b (søger siden i trekanten man går til)", "c = c1/k (søger siden i trekanten man går fra, isoleret fra c1=k·c)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne k fra et fuldt kendt sidepar, og derefter gange eller dividere med k for at finde en ukendt tilsvarende side"],
  workedExamples: [
    "a=4,a1=10 (kendt par) → k=10/4=2,5; b=7 (lille trekant) → b1=2,5·7=17,5 cm",
    "k=3 (allerede fundet), c1=21 (stor trekant) → c=21/3=7 cm (IKKE 21·3=63 — forkert retning)",
    "a=5,a1=8 (kendt par) → k=8/5=1,6; en anden lille side=10 → tilsvarende store side=10·1,6=16 cm",
  ],
  prerequisiteConcepts: ["HF-MAT-C-15-03 (skalafaktoren k=a1/a)"],
  excludedConcepts: ["anvendelse på virkelige højder/afstande — HF-MAT-C-15-05"],
  expectedAbilities: ["finde skalafaktoren fra et fuldt kendt sidepar, og derefter bruge den til at beregne en ukendt tilsvarende sidelængde i begge retninger"],
  compatibleFamilyIds: ["similar-triangles.unknown-side.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_15_04);

export default context_hf_mat_c_15_04;
