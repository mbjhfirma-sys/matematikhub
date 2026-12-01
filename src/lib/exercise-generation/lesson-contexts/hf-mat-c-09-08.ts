import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-08 ("Aflæsning af funktionsværdier",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne aflæse f(x) på en graf ved at gå fra en kendt x-værdi op eller ned til grafen og derefter aflæse y-værdien. Eleven skal forstå forskellen mellem at aflæse en værdi og beregne den algebraisk.",
  definitions: [
      "at aflæse en funktionsværdi betyder at finde f(x) direkte fra grafen, uden at bruge en forskrift",
    ],
  conceptsIntroduced: [
      "fremgangsmåden ved aflæsning: find x på x-aksen, gå lodret til grafen, gå derfra vandret til y-aksen",
      "en aflæst værdi, der ikke falder præcist på et mærke, er kun en tilnærmelse (angives med tilnærmelsestegnet ≈)",
      "man skal tjekke aksernes inddeling (hvad hvert mærke svarer til), før man aflæser en værdi",
    ],
  formulasTaught: [],
  notationTaught: [
      "≈ (tilnærmelsestegn) ved upræcis aflæsning",
    ],
  calculationMethodsTaught: [
      "aflæse f(x) for en given x-værdi ved at gå lodret fra x-aksen til grafen og derefter vandret til y-aksen",
    ],
  workedExamples: [
      "graf for f(x)=2x+2: f(4)=10 og f(2)=6, aflæst og efterfølgende bekræftet algebraisk",
      "en graf hvor punktet ved x=3 ligger mellem 7 og 8 på y-aksen aflæses som ≈7,4",
      "f(0)=2 aflæst direkte, hvor grafen skærer y-aksen",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-09-04 (koordinatsystemet)",
      "HF-MAT-C-09-07 (fra forskrift til graf)",
    ],
  excludedConcepts: [
      "at finde x ud fra en given funktionsværdi — HF-MAT-C-09-09",
    ],
  expectedAbilities: [
      "aflæse en funktionsværdi f(x) for en given x-værdi direkte på en graf, uden at kende forskriften",
    ],
  compatibleFamilyIds: [
      "function-graph.read-value.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_08);

export default context_hf_mat_c_09_08;
