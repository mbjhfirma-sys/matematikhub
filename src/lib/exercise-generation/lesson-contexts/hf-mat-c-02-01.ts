import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-02-01 ("Hvad er en brøk?",
 * chapter "Brøkregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_02_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-02-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at en brøk beskriver et forhold mellem to tal. Eleven skal kende betydningen af tæller, nævner og brøkstreg og kunne visualisere en brøk som en del af en helhed. Eleven skal forstå, hvorfor nævneren ikke må være nul.",
  definitions: [
      "en brøk beskriver et forhold mellem to tal; tælleren (øverst) angiver antal valgte dele, nævneren (nederst) angiver hvor mange lige store dele helheden er delt i",
      "brøkstregen betyder division: tælleren divideret med nævneren",
    ],
  conceptsIntroduced: [
      "en brøk kan visualiseres som en del af en helhed (fx en pizza delt i lige store stykker)",
      "en brøk kan også beskrive en placering på tallinjen, ikke kun et stykke af en helhed",
      "tælleren kan være større end nævneren (en brøk kan være større end 1, fx 10/8)",
      "nævneren må aldrig være nul, fordi division med nul ikke er defineret",
    ],
  formulasTaught: [],
  notationTaught: [
      "brøkstreg med tæller over og nævner under",
    ],
  calculationMethodsTaught: [
      "aflæse/opstille en brøk fra en delt helhed (antal valgte dele / antal lige store dele i alt)",
      "placere en brøk større end 1 på en tallinje ved at dele hvert enhedsinterval i nævnerens antal stykker",
    ],
  workedExamples: [
      "3/8 af en pizza delt i otte stykker, hvoraf tre er valgt",
      "8/8 = 1 (hele pizzaen)",
      "4/8 = 1/2 (samme værdi som en halv)",
      "10/8: hele den første pizza (8/8) plus 2/8 af den anden",
      "5/4 svarer til 1 og 1/4, placeret mellem 1 og 2 på tallinjen",
    ],
  prerequisiteConcepts: [
      "grundlæggende division",
      "de fire regningsarter (HF-MAT-C-01-03)",
    ],
  excludedConcepts: [
      "forkortelse og forlængelse af brøker — næste lektion (HF-MAT-C-02-02)",
      "addition/subtraktion/multiplikation/division af brøker — senere lektioner i dette kapitel",
    ],
  expectedAbilities: [
      "forklare betydningen af tæller, nævner og brøkstreg",
      "visualisere en brøk som del af en helhed eller som et punkt på tallinjen",
      "forklare hvorfor nævneren ikke må være nul",
    ],
  compatibleFamilyIds: [
      "fraction-meaning.visualize.v1",
      // UNIFIED LEARNING EXPERIENCE directive §10 — Stage 3's curated
      // sequence (curated-sequences.ts) draws on these too.
      "fraction-meaning.identify-part.v1",
      "fraction-meaning.build-model.v1",
      "fraction-meaning.complement.v1",
      "fraction-meaning.whole-from-part.v1",
      "fraction-meaning.applied-problem.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_02_01);

export default context_hf_mat_c_02_01;
