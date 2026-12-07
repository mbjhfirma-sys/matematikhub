import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-13 ("Fraktiler").
 */
const hfMatC2013Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at median og kvartiler er særlige eksempler på fraktiler, og kunne finde en p-procent-fraktil for et vilkårligt p ved aflæsning (eller interpolation) på en sumkurve.",
  definitions: ["en p-procent-fraktil er den observationsværdi, der svarer til p procent kumuleret frekvens på sumkurven, for p mellem 0 og 100"],
  conceptsIntroduced: [
    "medianen er 50-procent-fraktilen, og kvartilerne er 25- og 75-procent-fraktilerne — specialtilfælde af den generelle fraktil",
    "samme fremgangsmåde som ved median/kvartiler, blot med et vilkårligt p: start ved p procent på den lodrette akse, gå til kurven, og lodret ned til x-aksen",
    "en fraktil er en OBSERVATIONSVÆRDI (fx målt i minutter), ikke selve procenttallet — de to skal ikke forveksles",
    "området mellem en lav og en høj fraktil (fx 10% og 90%) indeholder en andel svarende til forskellen mellem deres procenter (her 80 procentpoint)",
  ],
  formulasTaught: [],
  notationTaught: ["p-procent-fraktil"],
  calculationMethodsTaught: ["start ved den ønskede procent p på y-aksen, gå til sumkurven, og aflæs (eller interpolér) den tilsvarende x-værdi"],
  workedExamples: ["10-procent-fraktilen aflæses til 6 minutter, 90-procent-fraktilen til 34 minutter — området mellem dem indeholder cirka 80% af observationerne"],
  prerequisiteConcepts: ["HF-MAT-C-20-12 (kvartiler på en sumkurve)"],
  excludedConcepts: [],
  expectedAbilities: ["finde en vilkårlig p-procent-fraktil på en sumkurve, og forklare forskellen mellem fraktilens procent og dens værdi"],
  compatibleFamilyIds: ["grouped-stats.sumkurve-interpolate.v1"],
};

lessonContextSchema.parse(hfMatC2013Context);

export default hfMatC2013Context;
