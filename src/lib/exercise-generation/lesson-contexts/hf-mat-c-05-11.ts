import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-11 ("Grafisk ligningsløsning",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_11: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvordan en ligning kan løses grafisk ved at tegne venstre- og højresidens udtryk som to funktioner. Eleven skal kunne identificere skæringspunktet og forstå, hvorfor skæringspunktets x-koordinat er ligningens løsning.",
  definitions: [
      "en ligning kan løses grafisk ved at opfatte venstre- og højreside som to funktioner f(x) og g(x), tegne deres grafer, og finde skæringspunktet",
      "skæringspunktets x-koordinat er ligningens løsning; y-koordinaten er blot funktionernes fælles værdi dér, ikke selve løsningen",
    ],
  conceptsIntroduced: [
      "to rette linjer der skærer hinanden har netop ét fælles punkt, som svarer til netop én løsning af ligningen",
      "parallelle, forskellige linjer skærer ikke hinanden, hvilket svarer til at ligningen ingen løsning har",
      "sammenfaldende linjer svarer til at ligningen er sand for alle x (uendeligt mange løsninger)",
      "en aflæst grafisk løsning kan være upræcis; algebraisk kontrol giver den eksakte værdi",
    ],
  formulasTaught: [],
  notationTaught: [
      "f(x), g(x) for funktionsnotation",
      "x-akse og y-akse i et koordinatsystem",
    ],
  calculationMethodsTaught: [
      "opskrive venstre- og højreside af en ligning som to funktioner",
      "beregne funktionsværdier i to punkter for at tegne hver linje",
      "aflæse skæringspunktets koordinater og bruge x-koordinaten som løsning",
      "kontrollere den aflæste løsning algebraisk ved indsættelse",
    ],
  workedExamples: [
      "2x+1=x+4 → f(x)=2x+1, g(x)=x+4, skæringspunkt (3,7), løsning x=3",
      "kontrol: 2·3+1=7 og 3+4=7",
    ],
  prerequisiteConcepts: [
      "hvad er en ligning (HF-MAT-C-05-01)",
      "kontrol af ligningens løsning (HF-MAT-C-05-10)",
    ],
  excludedConcepts: [
      "lineære funktioners hældning og skæring med akserne som selvstændigt emne — kapitel 10 (Lineære funktioner)",
    ],
  expectedAbilities: [
      "opskrive venstre- og højreside af en ligning som to funktioner og tegne deres grafer",
      "identificere skæringspunktet og aflæse løsningen som x-koordinaten",
      "forklare hvad parallelle eller sammenfaldende linjer betyder for ligningens løsningsmængde",
    ],
  compatibleFamilyIds: [
      "linear-equation.graphical-solve.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_11);

export default context_hf_mat_c_05_11;
