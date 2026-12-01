import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-13 ("Skæring mellem to funktioner",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_13: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at to funktioner skærer hinanden, når f(x)=g(x). Eleven skal kunne bestemme skæringspunkter grafisk eller med et digitalt værktøj og forstå betydningen af både x- og y-koordinaten. Eleven skal også kunne arbejde med forelagte funktioner, der ikke er lineære eller eksponentielle, uden at skulle kende en fuldstændig teori for disse funktionstyper.",
  definitions: [
      "to funktioner f og g skærer hinanden i et punkt, hvor f(x)=g(x) — begge koordinater (x og den fælles y-værdi) udgør skæringspunktet",
    ],
  conceptsIntroduced: [
      "skæringspunktet findes ved at løse ligningen f(x)=g(x) for x og derefter indsætte løsningen i én af forskrifterne for at finde y",
      "to grafer kan skære hinanden i flere punkter, selv når ingen af dem er rette linjer",
    ],
  formulasTaught: [
      "f(x) = 10x+40",
      "g(x) = 5x+70",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "opstille ligningen f(x)=g(x), løse den for x, og derefter indsætte x i én af forskrifterne for at finde den fælles y-værdi",
      "kontrollere skæringspunktet ved at indsætte x i BÅDE forskrifter og bekræfte samme y-værdi",
    ],
  workedExamples: [
      "f(x)=10x+40 og g(x)=5x+70: f(x)=g(x) giver 10x+40=5x+70 → 5x=30 → x=6, og f(6)=g(6)=100, så skæringspunktet er (6,100)",
      "h(x)=x² og k(x)=4: skærer i to punkter, (-2,4) og (2,4)",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-05-11 (grafisk ligningsløsning)",
      "HF-MAT-C-09-05 (beregning af funktionsværdier)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "bestemme skæringspunktet (begge koordinater) mellem to lineære funktioner algebraisk",
      "kontrollere et skæringspunkt ved at indsætte x i begge forskrifter",
    ],
  compatibleFamilyIds: [
      "function-intersection.find-point.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_13);

export default context_hf_mat_c_09_13;
