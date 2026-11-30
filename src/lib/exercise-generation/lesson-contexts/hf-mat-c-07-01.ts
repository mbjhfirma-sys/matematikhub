import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-01 ("Hvad betyder procent?",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at procent betyder hundrededele. Eleven skal kunne omregne mellem procent, decimaltal og brøker og visualisere procentdele som områder af en figur med 100 lige store felter.",
  definitions: [
      "Procent betyder \"per hundrede\" (pr. 100 dele af en helhed).",
      "En procentdel kan altid opfattes som en brøk med nævneren 100.",
    ],
  conceptsIntroduced: [
      "Procent som hundrededele af en helhed",
      "Omregning procent -> decimaltal (divider med 100)",
      "Omregning decimaltal -> procent (multiplicer med 100)",
      "Procentdele over 100 % (helheden overskredet, f.eks. 150 %)",
      "Betydningen af at identificere 'hvad er helheden' før man taler om en procentdel",
      "Procent gælder for grupper af enhver størrelse via skalering (f.eks. 5/20 = 25/100)",
    ],
  formulasTaught: [
      "p % = p/100",
      "decimaltal -> procent: gange med 100",
      "procent -> decimaltal: divider med 100",
    ],
  notationTaught: [
      "%-tegnet som forkortelse for 'per 100'",
      "Skrivning af en procentdel som brøk med nævner 100 (f.eks. 25/100)",
    ],
  calculationMethodsTaught: [
      "Aflæsning af en procentdel direkte fra et 10x10-rude-diagram (skraverede felter ud af 100)",
      "Reduktion af en hundrededels-brøk til enklere form (25/100 = 1/4 = 0,25)",
      "Skalering af en delmængde/helhed-brøk til hundrededele (5/20 -> 25/100) for grupper, der ikke naturligt har 100 elementer",
    ],
  workedExamples: [
      "25 ud af 100 felter skraveret -> 25/100 = 1/4 = 0,25 = 25 %",
      "150 % illustreret som et beløb, der er halvanden gang større end helheden",
      "0,08 sammenlignet med 0,8 for at vise den almindelige fejl at forveksle 8 % med 80 %",
      "En gruppe på 20 elever, hvor 5 er skraveret, omskrevet til 25/100 = 25 % via skalering",
    ],
  prerequisiteConcepts: [
      "Brøker og deres værdi (HF-MAT-C-02)",
      "Decimaltal og titalssystemet (HF-MAT-C-01)",
    ],
  excludedConcepts: [
      "Beregning af en procentdel af en konkret størrelse (hører til HF-MAT-C-07-02)",
      "Beregning af hvor stor en andel en del udgør af en helhed i et regnestykke (hører til HF-MAT-C-07-03)",
      "Vækstrate og fremskrivningsfaktor (hører til HF-MAT-C-07-05/07-06)",
    ],
  expectedAbilities: [
      "Kan omregne et givent decimaltal til procent og omvendt",
      "Kan aflæse og angive en procentdel fra et hundrede-felt-diagram",
      "Kan forklare hvorfor 150 % er muligt, og hvad det betyder",
      "Kan undgå at forveksle f.eks. 0,08 og 0,8 (en faktor 10-fejl)",
    ],
  compatibleFamilyIds: [
      "percentage-basics.convert.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_01);

export default context_hf_mat_c_07_01;
