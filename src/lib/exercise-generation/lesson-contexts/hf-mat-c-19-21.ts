import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-21 ("Statistik med digitale
 * værktøjer") — content-only, a digital-tool-usage procedure (entering
 * data into a spreadsheet, using its built-in statistical functions,
 * choosing and configuring a box-plot chart type) rather than new
 * mathematics. The underlying arithmetic (mean, median, quartiles) is
 * already every computational family earlier in this chapter.
 */
const hfMatC1921Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-21",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne indtaste rå observationer korrekt i et digitalt værktøj (regneark), bruge dets indbyggede funktioner til at beregne statistiske deskriptorer, og fremstille og fortolke et boksplot — mens man er opmærksom på, at digitale værktøjer kan bruge andre kvartildefinitioner end formelsamlingens.",
  definitions: [],
  conceptsIntroduced: [
    "hver observationsværdi placeres i sin egen celle under en overskrift, og kun observationscellerne markeres, før en funktion anvendes",
    "et digitalt værktøjs kvartilfunktion kan give et andet resultat end formelsamlingens metode — ved første skriftlige delprøve bruges formelsamlingens definition, ved anden delprøve accepteres værktøjets gængse standard, men man skal være konsekvent inden for samme besvarelse",
    "et skærmbillede alene er ikke en tilstrækkelig forklaring — resultaterne skal vises og fortolkes i besvarelsen",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["kontrollér et digitalt værktøjs resultater med en uafhængig udregning efter formelsamlingens metode, når de to kan afvige"],
  workedExamples: [
    "ti ventetider: 12,4,7,9,4,6,10,8,5,15 → værktøjets middelværdi=8 (kontrolleret: sum=80, 80/10=8); median=7,5; formelsamlingens kvartiler: Q1=5, Q3=10",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-11 (nedre og øvre kvartil)", "HF-MAT-C-19-17 (hvad er et boksplot)"],
  excludedConcepts: [],
  expectedAbilities: ["bruge et digitalt værktøj til at beregne statistiske deskriptorer og fremstille et boksplot, og forklare eventuelle afvigelser fra formelsamlingens metode"],
  compatibleFamilyIds: ["statistics-quartiles.quartile-set.v1"],
};

lessonContextSchema.parse(hfMatC1921Context);

export default hfMatC1921Context;
