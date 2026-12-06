import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-19 ("Aflæsning og fortolkning
 * af boksplot"). The platform has no box-plot rendering widget yet (see
 * HF-MAT-C-19-06's own note); the five values are presented as text
 * instead of a figure, which still exercises the manuscript's own
 * reading/interpreting skill without the raw visual-reading step.
 */
const hfMatC1919Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-19",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne aflæse de fem værdier fra et boksplot, beregne kvartilbredde og variationsbredde ud fra dem, og vurdere, hvilke konklusioner figuren faktisk understøtter.",
  definitions: [],
  conceptsIntroduced: [
    "'mindst halvdelen ligger på eller under medianen' er altid sand, uanset de konkrete tal — det følger direkte af medianens egen definition",
    "'omkring den centrale halvdel ligger mellem Q1 og Q3' er en naturlig, men ikke eksakt, fortolkning — ved gentagne værdier kan flere observationer ligge præcis på kvartilgrænserne",
    "man kan IKKE aflæse hyppigheden af en enkelt værdi, gennemsnittet eller det samlede antal observationer direkte fra et boksplot",
    "to datasæt kan give identiske boksplot (samme fem værdier), selvom de enkelte observationer i øvrigt er fordelt forskelligt imellem dem",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["aflæs de fem værdier fra venstre mod højre, og beregn kvartilbredde (Q3−Q1) og variationsbredde (max−min) ud fra dem"],
  workedExamples: ["skostørrelser: min=35, Q1=38, median=40, Q3=42, max=45 → KB=4, VB=10; 'mindst halvdelen har størrelse 40 eller derunder' er sand"],
  prerequisiteConcepts: ["HF-MAT-C-19-17 (hvad er et boksplot)", "HF-MAT-C-19-15 (kvartilbredde)"],
  excludedConcepts: [],
  expectedAbilities: ["aflæse et boksplots fem værdier, beregne spredningsmål ud fra dem, og vurdere om en given påstand er understøttet af figuren"],
  compatibleFamilyIds: ["statistics-boxplot.read-and-interpret.v1"],
};

lessonContextSchema.parse(hfMatC1919Context);

export default hfMatC1919Context;
