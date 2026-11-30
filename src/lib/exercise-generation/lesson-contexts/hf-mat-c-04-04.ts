import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-04-04 ("Multiplikation ind i parenteser",
 * chapter "Algebra og bogstavregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_04_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-04-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå den distributive lov og kunne gange et tal eller en variabel ind i en parentes. Eleven skal kunne anvende reglen a(b+c)=ab+ac og forstå, hvorfor alle led i parentesen skal multipliceres.",
  definitions: [
      "den distributive lov: a(b+c) = a·b + a·c — faktoren udenfor parentesen ganges med hvert led inde i parentesen",
    ],
  conceptsIntroduced: [
      "en parentes ganget med et tal udenfor kan tænkes som flere ens grupper lagt sammen (konkretiseret med poser af frugt)",
      "når faktoren udenfor er negativ, skal fortegnet på hvert produkt vendes korrekt",
      "en glemt multiplikation af ét led i parentesen giver et forkert resultat — alle led skal ganges, også det sidste",
    ],
  formulasTaught: [
      "a(b+c) = ab + ac",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "gange faktoren udenfor parentesen med hvert led inde i parentesen, ét led ad gangen",
      "holde styr på fortegn, særligt når faktoren udenfor er negativ",
      "kontrollere resultatet ved at indsætte en talværdi for variablen i både det oprindelige og det udregnede udtryk",
    ],
  workedExamples: [
      "3(x+2) = 3x+6",
      "4(2x−3) = 8x−12",
      "−2(x+5) = −2x−10",
      "−2(3x−4+1) = −6x+6 (kontrolleret med x=1: begge giver 0)",
    ],
  prerequisiteConcepts: [
      "algebraiske udtryk (HF-MAT-C-04-02)",
      "regning med negative tal (HF-MAT-C-01-04)",
    ],
  excludedConcepts: [
      "minus foran en parentes uden en foranstående faktor — næste lektion (HF-MAT-C-04-05)",
      "multiplikation af to parenteser med hinanden — senere lektion (HF-MAT-C-04-06)",
    ],
  expectedAbilities: [
      "gange et tal eller en variabel ind i en parentes med flere led",
      "anvende korrekte fortegn når faktoren udenfor er negativ",
      "kontrollere en udregning ved indsættelse af en talværdi",
    ],
  compatibleFamilyIds: [
      "algebra-expand.distribute.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_04_04);

export default context_hf_mat_c_04_04;
