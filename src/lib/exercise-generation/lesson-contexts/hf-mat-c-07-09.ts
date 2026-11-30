import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-09 ("Gentagne procentvise ændringer",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at gentagne procentvise ændringer beregnes ved at multiplicere fremskrivningsfaktorerne. Eleven skal kunne beregne den samlede ændring og forstå, hvorfor en stigning på 20 % efterfulgt af et fald på 20 % ikke giver den oprindelige værdi.",
  definitions: [
      "Gentagne procentvise ændringer beregnes ved at multiplicere deres respektive fremskrivningsfaktorer, ikke ved at lægge procenterne sammen.",
    ],
  conceptsIntroduced: [
      "Sammensat fremskrivningsfaktor = produktet af de enkelte faktorer",
      "Modintuitivt resultat: +20 % derefter -20 % giver IKKE den oprindelige værdi tilbage (fordi det andet trin virker på det ændrede beløb)",
      "To ens stigninger på +10 % giver samlet +21 %, ikke +20 %",
      "Flertrins-beregning over tre eller flere successive ændringer",
    ],
  formulasTaught: [
      "Samlet faktor = F_1 · F_2 · ... · F_n",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "Multiplikation af successive fremskrivningsfaktorer for at finde den samlede ændring over flere trin",
      "Udtræk af den samlede procentvise ændring ved at trække 1 fra det samlede produkt",
    ],
  workedExamples: [
      "100 kr +20 % derefter -20 %: 100 -> 120 -> 96 kr (ikke tilbage til 100), samlet faktor 1,20 · 0,80 = 0,96 -> netto -4 %",
      "To successive stigninger på +10 %: samlet faktor 1,10 · 1,10 = 1,21 -> +21 %, ikke +20 %",
      "Tre-trins eksempel: 200 -> 220 -> 264 -> 198 kr via faktorerne 1,10 · 1,20 · 0,75 = 0,99 -> netto -1 %",
    ],
  prerequisiteConcepts: [
      "Fremskrivningsfaktoren F = 1+r (HF-MAT-C-07-06)",
      "Anvendelse af S = B·F til en slutværdi (HF-MAT-C-07-07)",
    ],
  excludedConcepts: [
      "Procentpoint-begrebet (hører til HF-MAT-C-07-10)",
      "Rentes rente og kapitalfremskrivningsformlen (hører til kapitel 8)",
    ],
  expectedAbilities: [
      "Kan beregne den samlede fremskrivningsfaktor for to eller flere successive procentvise ændringer ved multiplikation",
      "Kan forklare hvorfor +20 % og derefter -20 % ikke giver den oprindelige værdi tilbage",
      "Kan omregne et samlet produkt af faktorer til en samlet procentvis ændring",
    ],
  compatibleFamilyIds: [
      "percentage-change.repeated.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_09);

export default context_hf_mat_c_07_09;
