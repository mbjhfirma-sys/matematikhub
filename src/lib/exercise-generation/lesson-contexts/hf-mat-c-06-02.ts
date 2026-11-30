import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-06-02 ("Indsættelse i formler",
 * chapter "Formler og formelomskrivning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_06_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-06-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende en formel ved at indsætte kendte værdier og beregne den ukendte størrelse. Eleven skal kunne følge regningsarternes hierarki og angive resultatet med korrekt enhed, eksempelvis ved beregning af et areal.",
  definitions: [],
  conceptsIntroduced: [
      "når man indsætter værdier i en formel med potenser eller brøker, skal man følge regningsarternes hierarki (potens før multiplikation, osv.)",
      "hvis de oplyste størrelser har forskellige enheder, skal de omregnes til samme enhed før de indsættes",
      "resultatets enhed afhænger af enhederne på de indsatte størrelser (fx km/t gange timer giver km)",
    ],
  formulasTaught: [
      "T = ½·h·g (trekantareal)",
      "s = v·t (afstand = hastighed gange tid)",
    ],
  notationTaught: [
      "cm² for arealenhed",
    ],
  calculationMethodsTaught: [
      "indsætte kendte værdier i en formel og beregne i korrekt regnerækkefølge",
      "omregne enheder (fx minutter til timer) så de passer til formlens forventede enhed, før man indsætter",
      "angive resultatet med den rigtige enhed (fx kvadratcentimeter for et areal)",
    ],
  workedExamples: [
      "T=½·5·8 = 20 cm² (trekantareal med h=5 cm, g=8 cm)",
      "s=v·t: v=18 km/t, t=30 min=0,5 t → s=9 km",
    ],
  prerequisiteConcepts: [
      "hvad er en formel (HF-MAT-C-06-01)",
      "regningsarternes hierarki (HF-MAT-C-01-05)",
    ],
  excludedConcepts: [
      "isolering af en variabel i en formel — næste lektion (HF-MAT-C-06-03)",
    ],
  expectedAbilities: [
      "indsætte kendte værdier i en formel og beregne den ukendte størrelse i korrekt rækkefølge",
      "omregne enheder så de passer til formlen før indsættelse",
      "angive resultatet med korrekt enhed",
    ],
  compatibleFamilyIds: [
      "formula-basics.substitute.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_06_02);

export default context_hf_mat_c_06_02;
