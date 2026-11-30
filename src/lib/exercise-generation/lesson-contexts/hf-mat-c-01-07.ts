import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-01-07 ("Afrunding og præcision",
 * chapter "Tal og grundlæggende regning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_01_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-01-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne afrunde tal til et bestemt antal decimaler og forstå forskellen mellem en eksakt og en tilnærmet værdi. Eleven skal kunne anvende lighedstegnet og tilnærmelsestegnet korrekt samt undgå unødvendig afrunding i mellemregninger.",
  definitions: [
      "en eksakt værdi er den nøjagtige værdi (fx brøken 10/3), mens en tilnærmet værdi er afrundet og markeres med tegnet ≈ (cirka lig med)",
      "afrundingsregel: er det ciffer der skal fjernes 5 eller større, rundes den sidste beholdte decimal op; er det 4 eller mindre, beholdes decimalen uændret",
    ],
  conceptsIntroduced: [
      "afrunding til et bestemt antal decimaler",
      "afrunding undervejs i mellemregninger kan give et forkert endeligt resultat (en afrundingsfejl der føres videre)",
      "et 9-tal der rundes op kan 'rykke' flere decimaler (fx 2,995 → 3,00)",
    ],
  formulasTaught: [],
  notationTaught: [
      "≈ (cirka lig med, for en tilnærmet værdi)",
      "= (lighedstegn, for en eksakt værdi)",
    ],
  calculationMethodsTaught: [
      "identificere det ciffer der afgør afrundingen (cifferet lige efter den sidste decimal man beholder)",
      "runde op hvis dette ciffer er 5 eller større, ellers beholde decimalen uændret",
      "bevare så mange decimaler som muligt i mellemregninger og først afrunde det færdige svar",
    ],
  workedExamples: [
      "10/3 ≈ 3,3 (afrundet til én decimal; eksakt værdi er 10/3)",
      "7,468 afrundet til to decimaler = 7,47",
      "7,468 afrundet til én decimal = 7,5",
      "2,995 afrundet til to decimaler = 3,00",
      "2,994 afrundet til to decimaler = 2,99",
      "(10/3)·3 = 10 eksakt, men 3,3·3 = 9,9 hvis man afrunder for tidligt",
    ],
  prerequisiteConcepts: [
      "decimaltal og forskellige repræsentationer (HF-MAT-C-01-06)",
    ],
  excludedConcepts: [
      "betydende cifre (significant figures) som formelt begreb — ikke nævnt i manuskriptet",
      "afrunding til hele tal/tiere — kun decimaler behandles her",
    ],
  expectedAbilities: [
      "afrunde et tal til et angivet antal decimaler",
      "bruge ≈ korrekt for tilnærmede værdier og = for eksakte værdier",
      "undgå at afrunde for tidligt i en flertrins-beregning",
    ],
  compatibleFamilyIds: [
      "rounding.precision.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_01_07);

export default context_hf_mat_c_01_07;
