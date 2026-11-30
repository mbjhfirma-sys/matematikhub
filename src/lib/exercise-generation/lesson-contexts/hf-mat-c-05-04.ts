import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-04 ("Ligninger med addition og subtraktion",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne isolere den ubekendte i simple ligninger ved hjælp af addition og subtraktion. Eleven skal eksempelvis kunne løse x+5=12 og x-4=10 og forklare, hvilken ligningsregel der anvendes.",
  definitions: [
      "at isolere den ubekendte betyder at få den til at stå alene på én side af lighedstegnet",
    ],
  conceptsIntroduced: [
      "man bruger den modsatte regningsart til at fjerne det der står sammen med x (plus fjernes med minus, minus fjernes med plus)",
      "en løsning må godt være negativ — metoden ændrer sig ikke, blot fordi resultatet bliver negativt",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "trække et tal fra på begge sider for at fjerne et led med plus foran x",
      "lægge et tal til på begge sider for at fjerne et led med minus foran x",
    ],
  workedExamples: [
      "x+5=12 → x=7",
      "x−4=10 → x=14",
      "x+8=3 → x=−5",
      "x+9=4 → x=−5",
      "x−6=−2 → x=4",
    ],
  prerequisiteConcepts: [
      "ligningsregler og balanceprincippet (HF-MAT-C-05-03)",
    ],
  excludedConcepts: [
      "ligninger løst med multiplikation/division — næste lektion (HF-MAT-C-05-05)",
    ],
  expectedAbilities: [
      "løse en ligning på formen x+a=b eller x−a=b",
      "forklare hvilken modsatte regningsart der bruges til at isolere x",
      "acceptere og kontrollere en negativ løsning",
    ],
  compatibleFamilyIds: [
      "linear-equation.one-step-additive.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_04);

export default context_hf_mat_c_05_04;
