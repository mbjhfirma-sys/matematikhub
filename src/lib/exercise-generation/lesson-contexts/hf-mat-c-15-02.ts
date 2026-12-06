import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-15-02 ("Tilsvarende sider",
 * chapter "Ensvinklede trekanter") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet. `similar-triangles.corresponding-side.v1` targets the
 * manuscript's own central warning directly ("Hvad nu, hvis jeg ved en
 * fejl sammenligner den store side... på otte med den lille side på
 * tre?") — identify the corresponding side by its OPPOSITE ANGLE, not by
 * screen position, including when the second triangle is drawn rotated
 * or upside down.
 */
const context_hf_mat_c_15_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-15-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne identificere tilsvarende sider i to ensvinklede trekanter ved hjælp af vinklerne. Eleven skal forstå, hvorfor forholdet mellem tilsvarende sidelængder er konstant.",
  definitions: [
    "tilsvarende vinkler: vinkler med samme størrelse og samme rolle i to ensvinklede trekanter (fx A og A1)",
    "tilsvarende sider: siden, der ligger over for en vinkel i den ene trekant, og siden, der ligger over for den TILSVARENDE vinkel i den anden (fx a over for A, og a1 over for A1)",
  ],
  conceptsIntroduced: [
    "man finder tilsvarende sider ved at se på, hvilken vinkel de ligger over for — IKKE ved at se på, hvor de ligger på tegningen (øverst/nederst/skråt)",
    "en typisk fejl er at sammenligne to sider, der bare ligner hinanden i størrelse eller position, i stedet for de sider, der faktisk ligger over for tilsvarende vinkler",
    "når to trekanter er ensvinklede, er forholdet mellem ALLE tre par tilsvarende sider det samme tal — det gælder ikke kun for ét bekvemt par",
    "at dreje eller spejle den ene trekant ændrer ikke, hvilke sider der svarer til hinanden — kun hvor de ser ud til at pege hen på tegningen",
  ],
  formulasTaught: [],
  notationTaught: ["a1, b1, c1 for siderne i den anden trekant, svarende til a, b, c i den første (samme indeks-stil som A1, B1, C1 for vinklerne)"],
  calculationMethodsTaught: ["finde den side i den anden trekant, der svarer til en given side i den første, ved at identificere dens modstående vinkel"],
  workedExamples: [
    "a=3,b=4,c=5 (lille trekant); a1=6,b1=8,c1=10 (stor trekant, drejet): a1/a=2, b1/b=2, c1/c=2 — samme forhold for alle tre par",
    "en FEJLAGTIG sammenligning (8 cm over for B1, mod 3 cm over for A, ikke tilsvarende vinkler) giver 8/3≈2,67 — IKKE det fælles forhold 2; fejlen er valget af sider, ikke udregningen",
  ],
  prerequisiteConcepts: ["HF-MAT-C-15-01 (ensvinklede trekanter, tilsvarende vinkler)", "HF-MAT-C-14-03 (side-notation: a ligger over for A)"],
  excludedConcepts: ["skalafaktoren som navngivet begreb k — HF-MAT-C-15-03"],
  expectedAbilities: ["identificere, hvilken side i en ensvinklet trekant der svarer til en given side i en anden, ved at bruge deres modstående vinkler, uanset trekantens orientering på tegningen"],
  compatibleFamilyIds: ["similar-triangles.corresponding-side.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_15_02);

export default context_hf_mat_c_15_02;
