import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-10 ("Kontrol af ligningens løsning",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne kontrollere, om en fundet løsning er korrekt, ved at indsætte værdien af den ubekendte i den oprindelige ligning. Eleven skal kunne beregne begge sider separat og undersøge, om de giver samme resultat.",
  definitions: [
      "at kontrollere en løsning betyder at indsætte den foreslåede værdi i den OPRINDELIGE ligning og beregne hver side separat for at se om de giver samme resultat",
    ],
  conceptsIntroduced: [
      "kontrol skal ske i den oprindelige ligning, ikke kun i et sidste omskrivningstrin, da en fejl i en tidligere omskrivning ellers kan gå ubemærket",
      "hvis en ligning kan have flere løsninger (fx en potensligning), beviser det ikke at der ikke findes flere, selvom én kandidat passer",
      "kontrol afgør om en kandidat er en løsning, men afgør ikke i sig selv hvor en fejl i tidligere mellemregninger ligger",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "indsætte den foreslåede værdi i hele venstresiden af den oprindelige ligning og beregne",
      "indsætte den samme værdi i hele højresiden og beregne",
      "sammenligne de to resultater for at afgøre om kandidaten er en løsning",
    ],
  workedExamples: [
      "4x−3=17, x=5: venstre=17, højre=17 (løsning)",
      "4x−3=17, x=4: venstre=13, højre=17 (ikke løsning)",
      "3x+2=2x+9, x=7: venstre=23, højre=23 (løsning)",
      "2(x+3)=16, x=8 (forkert forslag): venstre=22≠16; korrekt løsning er x=5: venstre=16=højre",
    ],
  prerequisiteConcepts: [
      "hvad er en ligning (HF-MAT-C-05-01)",
      "ligninger med parenteser (HF-MAT-C-05-08)",
    ],
  excludedConcepts: [
      "grafisk løsning og CAS-løsning — næste lektioner (HF-MAT-C-05-11/12)",
    ],
  expectedAbilities: [
      "kontrollere en foreslået løsning ved at beregne begge sider af den oprindelige ligning separat",
      "afgøre om en kandidatværdi er en korrekt løsning",
      "forklare hvorfor kontrol skal ske i den oprindelige ligning",
    ],
  compatibleFamilyIds: [
      "linear-equation.verify-solution.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_10);

export default context_hf_mat_c_05_10;
