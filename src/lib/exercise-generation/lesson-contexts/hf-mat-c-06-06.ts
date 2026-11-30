import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-06-06 ("Opstilling af formler fra virkeligheden",
 * chapter "Formler og formelomskrivning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_06_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-06-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille en simpel matematisk formel ud fra en sproglig beskrivelse. Eleven skal eksempelvis kunne opstille en formel for den resterende mængde arbejde, hvis man begynder med en bestemt arbejdsmængde og udfører en fast mængde pr. time.",
  definitions: [],
  conceptsIntroduced: [
      "en situation med en startværdi og en fast ændring pr. tidsenhed kan modelleres som (startværdi) − (fast ændring)·x, hvor x er antal tidsenheder",
      "man finder hvornår en størrelse er opbrugt/nul ved at sætte formlen lig med 0 og løse for x",
      "en formel har et gyldighedsområde — den giver kun mening inden for et bestemt interval (fx kan et resterende areal eller en resterende vandmængde ikke blive negativ)",
    ],
  formulasTaught: [
      "A = 150 − 10x (resterende areal)",
      "V = 120 − 8t (resterende vandmængde)",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "identificere startværdien og den faste ændring pr. tidsenhed i en tekstbeskrivelse",
      "opstille en formel på formen startværdi − (ændring)·x",
      "sætte formlen lig med nul for at finde hvornår den beskrevne mængde er opbrugt",
      "vurdere formlens gyldighedsområde i den praktiske sammenhæng",
    ],
  workedExamples: [
      "have på 150 m², luger 10 m²/time: A=150−10x; x=4 → A=110 m²; færdig efter x=15 timer",
      "vandtank 120 liter, løber ud med 8 l/min: V=120−8t; t=5 → V=80 liter; tom efter t=15 minutter",
    ],
  prerequisiteConcepts: [
      "opstilling af ligninger ud fra tekst (HF-MAT-C-05-13)",
      "isolering af en variabel (HF-MAT-C-06-03)",
    ],
  excludedConcepts: [
      "lineære funktioners hældning og skæring som selvstændigt begreb — kapitel 10 (Lineære funktioner)",
    ],
  expectedAbilities: [
      "opstille en formel for en situation med en startværdi og en fast ændring pr. tidsenhed",
      "bruge formlen til at beregne en størrelse på et givet tidspunkt, og til at finde hvornår den er opbrugt",
      "vurdere formlens gyldighedsområde i den praktiske sammenhæng",
    ],
  compatibleFamilyIds: [
      "formula-model.from-text.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_06_06);

export default context_hf_mat_c_06_06;
