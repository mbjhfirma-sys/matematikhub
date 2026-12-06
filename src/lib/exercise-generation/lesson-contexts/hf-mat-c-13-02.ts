import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-02 ("Data og punktplot",
 * chapter "Regression og matematisk modellering") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.data-table-point.v1`) — genuinely distinct from
 * `coordinate-system.plot-point.v1` (HF-MAT-C-09-04), whose own prompt
 * states coordinates directly with no table-reading step at all; this
 * lesson's own point is reading a value OUT of a small data table FIRST,
 * then placing the corresponding point — reuses the SAME underlying
 * point-placement widget/answer-kind, but a dedicated family for the
 * genuinely different two-step ask.
 */
const context_hf_mat_c_13_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne aflæse data fra en tabel og repræsentere sammenhørende værdier som punkter i et koordinatsystem. Eleven skal kunne vælge passende akser og grafvindue og undersøge, om punkterne viser en bestemt udvikling.",
  definitions: ["data er sammenhørende værdier, man har observeret eller registreret", "et punktplot viser hver sammenhørende x- og y-værdi som ét punkt, uden at forbinde punkterne med streger"],
  conceptsIntroduced: [
    "hver kolonne i en datatabel indeholder to værdier, der hører sammen — en x-værdi og den tilhørende y-værdi",
    "man finder et punkts koordinater direkte fra tabellen, ikke ved at regne sig frem fra det foregående punkt",
    "punkter forbindes IKKE med streger i et punktplot — man har kun observationer på bestemte tidspunkter, ikke ved alle tænkelige mellemliggende x-værdier",
    "et for stort grafvindue (fx 0-1000, når data ligger mellem 10 og 20) gør udviklingen svær at se; et snævert vindue skal stadig have tydelige aksetal",
  ],
  formulasTaught: [],
  notationTaught: ["punktplot", "grafvindue"],
  calculationMethodsTaught: ["aflæse en x- og en y-værdi, der hører sammen, fra en tabel, og placere det tilsvarende punkt i et koordinatsystem"],
  workedExamples: [
    "sandwichsalg, dag 0-4: 10, 13, 12, 16, 19 — punkterne (0,10),(1,13),(2,12),(3,16),(4,19)",
    "salget stiger generelt mod højre, men IKKE hver eneste dag (fra dag 1 til dag 2 falder det fra 13 til 12)",
  ],
  prerequisiteConcepts: ["koordinatsystemet (HF-MAT-C-09-04)"],
  excludedConcepts: ["at finde en funktion, der beskriver udviklingen — det er regression, HF-MAT-C-13-03/04"],
  expectedAbilities: ["aflæse et x- og y-værdipar fra en datatabel", "placere det tilsvarende punkt korrekt i et koordinatsystem"],
  compatibleFamilyIds: ["regression.data-table-point.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_02);

export default context_hf_mat_c_13_02;
