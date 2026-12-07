import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-12 ("Aflæsning af kvartiler på
 * en sumkurve").
 */
const hfMatC2012Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde kvartilsættet (Q1, median, Q3) for grupperede observationer ved at aflæse 25-, 50- og 75-procent-fraktilerne på en sumkurve.",
  definitions: ["ved grupperede observationer er nedre kvartil (Q1) 25-procent-fraktilen, medianen er 50-procent-fraktilen, og øvre kvartil (Q3) er 75-procent-fraktilen på sumkurven"],
  conceptsIntroduced: [
    "samme fremgangsmåde som ved medianen (HF-MAT-C-20-11), gentaget ved tre forskellige procenter: 25%, 50% og 75%",
    "kvartilsættet skrives i parentes i den sædvanlige rækkefølge (Q1, median, Q3)",
    "kvartilbredden kan findes direkte fra de aflæste værdier: KB=Q3−Q1",
    "rammer hjælpelinjerne ikke en tydeligt markeret værdi på aksen, angives et skøn (fx 'cirka 162'), ikke et tal med mange usikre decimaler",
  ],
  formulasTaught: ["kvartilbredde = Q3 − Q1"],
  notationTaught: [],
  calculationMethodsTaught: ["aflæs (eller interpolér) værdierne ved 25%, 50% og 75% på sumkurven"],
  workedExamples: [
    "sumkurve: (150,0%),(160,25%),(170,50%),(180,75%),(190,100%) → kvartilsæt (160,170,180), kvartilbredde=180−160=20",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-11 (median på en sumkurve)", "HF-MAT-C-19-11 (nedre og øvre kvartil)"],
  excludedConcepts: ["generelle fraktiler (andre procenter end 25/50/75) — det er næste lektion"],
  expectedAbilities: ["finde kvartilsættet for grupperede observationer ved lineær interpolation på en sumkurve"],
  compatibleFamilyIds: ["grouped-stats.sumkurve-interpolate.v1"],
};

lessonContextSchema.parse(hfMatC2012Context);

export default hfMatC2012Context;
