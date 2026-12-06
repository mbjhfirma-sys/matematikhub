import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-15-01 ("Hvad er ensvinklede
 * trekanter?", chapter "Ensvinklede trekanter") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. First lesson of a new sub-domain —
 * no chapter-14 family is directly reusable (that chapter's own
 * `triangle-basics.angle-sum.v1` computes a third angle but never
 * compares two triangles' angle SETS, which is this lesson's own new
 * skill). `similar-triangles.recognize.v1` targets the manuscript's own
 * practice shape directly (two angle pairs per triangle, decide
 * "ensvinklede" or not), including its own explicit counter-example
 * (30-60-90 vs 45-45-90: sharing one right angle is NOT enough).
 */
const context_hf_mat_c_15_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-15-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at ensvinklede trekanter har parvist lige store vinkler og samme geometriske form, men ikke nødvendigvis samme størrelse. Eleven skal kunne genkende ensvinklede trekanter, selv når de er drejet eller spejlet.",
  definitions: [
    "to trekanter er ensvinklede, hvis deres vinkler er lige store PARVIS (hver vinkel i den ene har en tilsvarende, lige stor vinkel i den anden) — størrelse og placering/orientering må gerne være forskellige",
  ],
  conceptsIntroduced: [
    "kender man to par lige store vinkler, følger det tredje par automatisk af vinkelsumreglen (180°) — man behøver ikke tjekke alle tre par direkte",
    "at dreje eller spejle en trekant ændrer ikke dens vinkler — to trekanter kan være ensvinklede, selv hvis den ene er vendt på hovedet eller spejlvendt",
    "det er IKKE nok, at trekanterne deler ÉN vinkel (fx begge har en ret vinkel) — alle tre par skal stemme, ikke kun et enkelt par",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["beregne den tredje vinkel i hver trekant (180° minus de to andre) og sammenligne de to sæt af tre vinkler"],
  workedExamples: [
    "trekant 1: 40°,60° → tredje vinkel 80°, altså {40,60,80}; trekant 2: 60°,80° → tredje vinkel 40°, altså {60,80,40} — samme sæt, derfor ensvinklede",
    "trekant 1: 30°,60°,90°; trekant 2: 45°,45°,90° — begge har en ret vinkel, men de øvrige vinkler er forskellige, så de er IKKE ensvinklede",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-05 (trekantens vinkelsum)"],
  excludedConcepts: ["tilsvarende sider og skalafaktor — HF-MAT-C-15-02/15-03"],
  expectedAbilities: ["afgøre, om to trekanter (hver givet ved to vinkler) er ensvinklede, ved at udregne og sammenligne deres fulde vinkelsæt"],
  compatibleFamilyIds: ["similar-triangles.recognize.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_15_01);

export default context_hf_mat_c_15_01;
