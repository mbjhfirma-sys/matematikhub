import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-06-01 ("Hvad er en formel?",
 * chapter "Formler og formelomskrivning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_06_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-06-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at en formel beskriver en matematisk sammenhæng mellem forskellige størrelser. Eleven skal kunne identificere de variable og konstanter, som indgår i formlen, og forstå deres betydning og måleenheder.",
  definitions: [
      "en formel er en generel regel der beskriver en matematisk sammenhæng mellem flere størrelser, gyldig for alle værdier af de variable (ikke kun ét konkret tilfælde)",
    ],
  conceptsIntroduced: [
      "en formel kan indeholde både variable (størrelser der kan ændre sig, fx bredde og højde) og konstanter (fastlåste tal, fx π)",
      "hvert bogstav i en formel har en bestemt betydning og måleenhed, som skal kendes før man bruger formlen",
      "en formel giver samme sammenhæng uanset hvilke konkrete tal man indsætter",
    ],
  formulasTaught: [
      "A = b·h (rektangelareal)",
      "A = π·r² (cirkelareal)",
    ],
  notationTaught: [
      "π som matematisk konstant (≈3,14)",
    ],
  calculationMethodsTaught: [
      "identificere hvilken størrelse hvert bogstav i en formel repræsenterer, og dets enhed",
      "indsætte konkrete værdier i en formel og beregne resultatet",
    ],
  workedExamples: [
      "A=b·h med b=4 m, h=3 m: A=12 m²",
      "samme formel med b=6 m, h=3 m: A=18 m²",
      "taxapris P=35+12·d: d=5 → P=95 kr; d=10 → P=155 kr",
    ],
  prerequisiteConcepts: [
      "hvad er en variabel (HF-MAT-C-04-01)",
      "algebraiske udtryk (HF-MAT-C-04-02)",
    ],
  excludedConcepts: [
      "indsættelse med enhedsomregning og regningsarternes hierarki i formler — næste lektion (HF-MAT-C-06-02)",
      "isolering af en variabel i en formel — senere lektion (HF-MAT-C-06-03)",
    ],
  expectedAbilities: [
      "forklare hvad en formel er, og identificere dens variable og konstanter",
      "forklare betydningen og enheden af hvert bogstav i en given formel",
      "indsætte konkrete værdier og beregne formlens resultat",
    ],
  compatibleFamilyIds: [
      "formula-basics.identify-components.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_06_01);

export default context_hf_mat_c_06_01;
