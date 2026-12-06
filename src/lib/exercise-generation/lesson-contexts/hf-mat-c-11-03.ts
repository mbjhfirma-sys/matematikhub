import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-03 ("Begyndelsesværdien b",
 * chapter "Eksponentielle funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. This is the
 * conceptual "why is b the value at x=0" lesson, distinct from
 * HF-MAT-C-11-10's own back-substitution computation (given a and ONE
 * non-zero point, solve for b) — compatibleFamilyIds names a family that
 * is not yet built; may end up content-only (worked example + reasoning
 * check, no dynamic family), the same honest treatment HF-MAT-C-09-01/
 * 11-01 get, if no family naturally fits beyond what HF-MAT-C-11-10
 * already covers.
 */
const context_hf_mat_c_11_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at b er funktionens begyndelsesværdi, fordi a^0=1, og at grafen derfor skærer y-aksen i (0,b). Eleven skal kunne aflæse og fortolke b.",
  definitions: ["begyndelsesværdien b er funktionsværdien ved x=0 — på grafen er det y-koordinaten i skæringspunktet med y-aksen"],
  conceptsIntroduced: [
    "f(0) = b·a^0 = b·1 = b for enhver eksponentiel funktion med positiv fremskrivningsfaktor — potensen a^0 er altid 1",
    "to modeller med samme fremskrivningsfaktor a men forskellig begyndelsesværdi b udvikler sig med samme procentvise rate, men starter forskellige steder på grafen",
    "b er altid modellens værdi ved x=0 — også selvom den første faktiske måling i en opgave svarer til et andet x (fx x=3, hvis målingerne først begynder 3 enheder efter det tidspunkt, x=0 betegner)",
  ],
  formulasTaught: ["f(x) = b·a^x", "f(0) = b"],
  notationTaught: ["b (begyndelsesværdi)"],
  calculationMethodsTaught: ["indsætte x=0 i forskriften for at bekræfte, at funktionsværdien bliver b", "aflæse b direkte som grafens skæringspunkt med y-aksen"],
  workedExamples: [
    "en computer til 8.000 kr. mister 20 %/år: f(x)=8.000·0,8^x, b=8.000, aflæst som grafens skæring med y-aksen",
    "f(0) = 8.000·0,8^0 = 8.000·1 = 8.000 — den generelle regel a^0=1 bekræftet konkret",
    "en anden computer til 12.000 kr. med samme fremskrivningsfaktor 0,8: samme procentvise fald, men en anden b, så en anden startplacering på grafen",
  ],
  prerequisiteConcepts: ["hvad en eksponentiel funktion er (HF-MAT-C-11-01)"],
  excludedConcepts: ["beregning af b ud fra a og ét IKKE-nul punkt (tilbagesubstitution) — HF-MAT-C-11-10"],
  expectedAbilities: ["forklare hvorfor b altid er f(0), og hvorfor det gælder for enhver eksponentiel funktion med positiv a", "aflæse begyndelsesværdien b direkte fra en graf eller forskrift"],
  compatibleFamilyIds: ["exponential-function.model-from-context.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_03);

export default context_hf_mat_c_11_03;
