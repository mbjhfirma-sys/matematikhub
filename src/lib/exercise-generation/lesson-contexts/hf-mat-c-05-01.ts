import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-01 ("Hvad er en ligning?",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at en ligning er et matematisk udsagn, hvor to udtryk sættes lig med hinanden. Eleven skal kende venstresiden, højresiden, lighedstegnet og den ubekendte. Eleven skal forstå, at formålet med ligningsløsning er at finde den værdi eller de værdier, som gør ligningen sand. Ligningen kan visualiseres som en vægt, hvor begge sider skal være i balance.",
  definitions: [
      "en ligning er et matematisk udsagn hvor to udtryk (venstreside og højreside) sættes lig med hinanden",
      "at løse en ligning betyder at finde alle værdier af den ubekendte, der gør udsagnet sandt",
      "en ligning kan visualiseres som en balancevægt, hvor begge sider skal veje det samme",
    ],
  conceptsIntroduced: [
      "forskellen mellem et algebraisk udtryk (ingen lighedstegn) og en ligning (med lighedstegn og krav om samme værdi på begge sider)",
      "man kan afprøve om et tal er en løsning, men det er ikke den generelle metode til at finde den",
      "at fjerne det samme fra begge sider af en balancevægt bevarer balancen — grundideen bag ligningsløsning",
      "en ligning kan have netop én løsning, flere løsninger, eller ingen løsning",
    ],
  formulasTaught: [],
  notationTaught: [
      "lighedstegn mellem venstreside og højreside",
      "x som symbol for den ubekendte",
    ],
  calculationMethodsTaught: [
      "afprøve om et foreslået tal er en løsning ved indsættelse",
      "fjerne det samme antal fra begge sider af en balancevægt (ligning) for at finde den ubekendte",
    ],
  workedExamples: [
      "x+3=7: x=2 giver 5≠7 (ikke løsning), x=4 giver 7=7 (løsning)",
      "x+2=10 → x=8 (fjern 2 fra begge sider)",
    ],
  prerequisiteConcepts: [
      "de fire regningsarter (HF-MAT-C-01-03)",
      "hvad er en variabel (HF-MAT-C-04-01)",
    ],
  excludedConcepts: [
      "den generelle ligningsform ax+b=c og førstegradsligningens definition — næste lektion (HF-MAT-C-05-02)",
      "ligningsregler for multiplikation/division — senere lektion (HF-MAT-C-05-03)",
    ],
  expectedAbilities: [
      "forklare hvad en ligning er, og skelne den fra et algebraisk udtryk",
      "afprøve om et givet tal er en løsning til en simpel ligning",
      "forklare balancevægt-princippet bag ligningsløsning",
    ],
  compatibleFamilyIds: [
      "linear-equation.identify-solution.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_01);

export default context_hf_mat_c_05_01;
