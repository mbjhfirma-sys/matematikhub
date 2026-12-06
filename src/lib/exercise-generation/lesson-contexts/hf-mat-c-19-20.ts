import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-20 ("Sammenligning af to
 * boksplot"). Same text-instead-of-figure approach as HF-MAT-C-19-19
 * (no box-plot rendering widget yet — see HF-MAT-C-19-06's own note).
 */
const hfMatC1920Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-20",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne sammenligne to boksplot over samme talakse: medianerne for det centrale niveau, kvartilbredderne for den centrale spredning, og variationsbredderne for det samlede spænd — og undgå konklusioner om enkelte observationer.",
  definitions: [],
  conceptsIntroduced: [
    "en større median i én gruppe betyder IKKE, at hver eneste observation i den gruppe er større end i den anden — områderne kan overlappe",
    "kvartilbredde og variationsbredde kan give MODSATTE svar på, hvilken gruppe der har størst spredning — de beskriver forskellige dele af fordelingen og skal sammenlignes hver for sig",
    "man kan ikke afgøre, hvilken gruppe der har flest observationer eller det største gennemsnit, ud fra boksplottene alene",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["sammenlign medianerne, kvartilbredderne (Q3−Q1) og variationsbredderne (max−min) for de to grupper hver for sig"],
  workedExamples: [
    "klasse A: min=5,Q1=10,m=15,Q3=20,max=30; klasse B: min=8,Q1=18,m=20,Q3=22,max=35 — B har 5 min. højere median; A har størst kvartilbredde (10 mod 4); B har alligevel størst variationsbredde (27 mod 25)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-19 (aflæsning og fortolkning af boksplot)"],
  excludedConcepts: [],
  expectedAbilities: ["sammenligne to datasæts median, kvartilbredde og variationsbredde, og formulere en præcis, veldokumenteret konklusion"],
  compatibleFamilyIds: ["statistics-boxplot.compare-two.v1"],
};

lessonContextSchema.parse(hfMatC1920Context);

export default hfMatC1920Context;
