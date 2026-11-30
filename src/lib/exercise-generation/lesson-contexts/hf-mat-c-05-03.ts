import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-03 ("Ligningsregler og balanceprincippet",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvorfor man må lægge det samme til, trække det samme fra, gange med det samme ikke-nul-tal og dividere med det samme ikke-nul-tal på begge sider af en ligning. Eleven skal forstå, at disse operationer bevarer ligningens løsninger, og kunne visualisere princippet med en balancevægt.",
  definitions: [
      "balanceprincippet: man må lægge til, trække fra, gange med eller dividere med samme tal på begge sider af en ligning, uden at ændre løsningen — ved gange/division skal tallet være forskelligt fra nul",
    ],
  conceptsIntroduced: [
      "hvorfor man ikke må gange begge sider med nul (al information om løsningen går tabt — alt bliver 0=0)",
      "hvorfor man ikke kan dividere med nul",
      "disse fire operationer kan alle 'gøres om' (er reversible), hvilket er grunden til at de bevarer løsningsmængden",
      "hvis man kun udfører en operation på én side (glemmer balancen), ændrer man ligningens løsning — ikke kun en kosmetisk fejl",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "anvende samme addition/subtraktion/multiplikation/division på begge sider af en ligning",
      "verificere en løsning ved at indsætte den i den oprindelige ligning efter en kæde af omskrivninger",
    ],
  workedExamples: [
      "3x+2=14 → (træk 2 fra) 3x=12 → (divider med 3) x=4",
      "x−2=6 → x=8 (læg 2 til)",
      "x/3=5 → x=15 (gang med 3)",
      "modeksempel: 2x+6=14, kun trække 6 fra venstre side giver fejlagtigt x=7 i stedet for det korrekte x=4",
    ],
  prerequisiteConcepts: [
      "hvad er en førstegradsligning (HF-MAT-C-05-02)",
    ],
  excludedConcepts: [
      "konkrete løsningsmetoder for addition/subtraktion-ligninger og multiplikation/division-ligninger hver for sig — næste to lektioner (HF-MAT-C-05-04/05)",
    ],
  expectedAbilities: [
      "forklare hvorfor balanceprincippets fire operationer bevarer en lignings løsning",
      "forklare hvorfor man ikke må gange/dividere med nul",
      "genkende en fejl hvor balancen ikke er bevaret på begge sider",
    ],
  compatibleFamilyIds: [
      "linear-equation.balance-principle.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_03);

export default context_hf_mat_c_05_03;
