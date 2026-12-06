import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-08 ("Absolut afvigelse",
 * chapter "Regression og matematisk modellering") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. Covered
 * together with HF-MAT-C-13-07/13-09 by `regression.deviation.v1` — see
 * that lesson's own doc comment for the shared-scenario rationale.
 */
const context_hf_mat_c_13_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne den absolutte afvigelse mellem en observeret værdi og en modelværdi med formelsamlingens notation Δy=y_obs−y_model. Eleven skal forstå, at afvigelsen efter denne definition kan være positiv eller negativ, og kunne visualisere den som en lodret forskel mellem et datapunkt og modelgrafen.",
  definitions: ["den absolutte afvigelse er Δy=y_obs−y_model — bemærk formelsamlingens egen rækkefølge (observeret MINUS model), ikke omvendt"],
  conceptsIntroduced: [
    "Δy er POSITIV, når observationen ligger OVER modellens graf, og NEGATIV, når den ligger UNDER — fortegnet skal bevares, ikke automatisk fjernes",
    "ordet 'absolut' her refererer til definitionen i formelsamlingen (y_obs−y_model med fortegn) — det er IKKE det samme som den matematiske numeriske værdi (|Δy|), som altid er ikke-negativ",
    "Δy har samme enhed som observationen selv (fx 'kunder', ikke 'procent')",
    "er y_obs og y_model ens, er Δy=0 — datapunktet ligger præcis på modelgrafen",
  ],
  formulasTaught: ["Δy = y_obs − y_model"],
  notationTaught: ["Δy (absolut afvigelse)"],
  calculationMethodsTaught: ["beregne modelværdien y_model=f(x_0), og derefter afvigelsen Δy=y_obs−y_model"],
  workedExamples: [
    "butikskunder, f(x)=10x+80; uge 2: y_model=10·2+80=100, y_obs=106, Δy=106−100=+6",
    "uge 3: y_model=10·3+80=110, y_obs=104, Δy=104−110=−6 (observationen ligger UNDER modellen)",
  ],
  prerequisiteConcepts: ["observeret værdi og modelværdi (HF-MAT-C-13-07)"],
  excludedConcepts: ["relativ (procentvis) afvigelse — HF-MAT-C-13-09"],
  expectedAbilities: ["beregne den absolutte afvigelse Δy=y_obs−y_model for en given x_0, inklusive korrekt fortegn", "forklare, hvad et positivt/negativt/nul-Δy betyder om datapunktets placering i forhold til modellen"],
  compatibleFamilyIds: ["regression.deviation.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_08);

export default context_hf_mat_c_13_08;
