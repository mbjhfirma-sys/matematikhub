import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-04 ("To sider og den
 * mellemliggende vinkel – SVS").
 */
const hfMatC1804Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne konstruere en trekant ud fra to kendte sidelængder og den MELLEMLIGGENDE vinkel mellem dem (SVS), og forstå hvorfor det netop skal være den mellemliggende vinkel, der bruges.",
  definitions: ["trekantstilfældet SVS: to sidelængder og vinklen MELLEM dem (den mellemliggende vinkel) er kendt"],
  conceptsIntroduced: [
    "konstruér den ene kendte side som grundlinje",
    "konstruér en stråle fra det fælles hjørne, der danner den kendte mellemliggende vinkel med grundlinjen",
    "konstruér en cirkel med centrum i det fælles hjørne og radius lig med den anden kendte sidelængde — skæringspunktet mellem cirklen og strålen er det tredje hjørne",
    "SVS giver en entydig trekant (for en valgt side af grundlinjen), fordi vinklen fastlægger retningen og den anden sidelængde fastlægger det præcise punkt på den retning",
    "vinklen SKAL være den, der ligger mellem de to kendte sider — hvis den oplyste vinkel i stedet ligger ved et andet hjørne, er det IKKE denne konstruktionsmetode, der kan bruges direkte",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: ["AB=8 cm, AC=5 cm, vinkel A (mellem AB og AC)=60° — konstruér AB, stråle fra A ved 60°, cirkel om A med radius 5; BC måles til cirka 7 cm"],
  prerequisiteConcepts: ["HF-MAT-C-18-03 (SSS)"],
  excludedConcepts: ["cosinusrelationen til at beregne BC uden konstruktion — det er A-niveau stof; her måles BC på den konstruerede figur"],
  expectedAbilities: ["identificere, hvilken vinkel der er den mellemliggende i en given SVS-opgave, og konstruere trekanten korrekt ud fra den"],
  compatibleFamilyIds: ["triangle-construction.svs-find-third-side.v1"],
};

lessonContextSchema.parse(hfMatC1804Context);

export default hfMatC1804Context;
