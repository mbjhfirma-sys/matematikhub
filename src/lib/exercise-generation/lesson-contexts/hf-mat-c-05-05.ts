import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-05 ("Ligninger med multiplikation og division",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne isolere den ubekendte ved hjælp af multiplikation og division. Eleven skal eksempelvis kunne løse 4x=20 og x/3=8 ved at anvende den modsatte regningsart på begge sider.",
  definitions: [],
  conceptsIntroduced: [
      "når x er ganget med et tal (koefficienten), dividerer man med det tal på begge sider for at isolere x",
      "når x er divideret med et tal, ganger man med det tal på begge sider",
      "fortegnet skal tages med når man ganger/dividerer med et negativt tal på begge sider",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "dividere begge sider med koefficienten for at isolere x i ax=b",
      "gange begge sider med nævneren for at isolere x i x/a=b",
      "holde styr på fortegn når koefficienten er negativ",
    ],
  workedExamples: [
      "4x=20 → x=5",
      "x/3=8 → x=24",
      "−2x=10 → x=−5",
      "−3x=18 → x=−6",
      "x/(−4)=3 → x=−12",
    ],
  prerequisiteConcepts: [
      "ligninger med addition og subtraktion (HF-MAT-C-05-04)",
      "regning med negative tal (HF-MAT-C-01-04)",
    ],
  excludedConcepts: [
      "ligninger der kræver flere regnetrin i kombination (addition OG division) — behandlet i HF-MAT-C-05-06",
      "x på begge sider — senere lektion (HF-MAT-C-05-07)",
    ],
  expectedAbilities: [
      "løse en ligning på formen ax=b eller x/a=b",
      "anvende korrekt fortegn ved en negativ koefficient",
      "forklare hvilken modsatte regningsart der bruges",
    ],
  compatibleFamilyIds: [
      "linear-equation.one-step-multiplicative.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_05);

export default context_hf_mat_c_05_05;
