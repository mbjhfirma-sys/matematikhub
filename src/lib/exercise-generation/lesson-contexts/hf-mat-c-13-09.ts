import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-09 ("Relativ afvigelse",
 * chapter "Regression og matematisk modellering") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. Covered
 * together with HF-MAT-C-13-07/13-08 by `regression.deviation.v1` — see
 * HF-MAT-C-13-07's own doc comment for the shared-scenario rationale.
 */
const context_hf_mat_c_13_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne den relative afvigelse mellem en observeret værdi og en modelværdi ved hjælp af r=y_obs/y_model−1. Eleven skal kunne omregne afvigelsen til procent og afgøre, om observationen ligger over eller under modellens forventede værdi.",
  definitions: ["den relative afvigelse er r=y_obs/y_model−1 — sætter den absolutte afvigelse i forhold til modelværdien, i stedet for at vise den som et rent tal"],
  conceptsIntroduced: [
    "man dividerer ALTID med MODELVÆRDIEN (sammenligningsgrundlaget), aldrig med observationen — division med den observerede værdi besvarer et andet spørgsmål",
    "formlen y_obs/y_model giver først forholdet som en andel af 100 % (fx 1,15 = 115 %); at trække 1 fra fjerner den oprindelige 100 % og giver selve den procentvise ÆNDRING (her 0,15 = 15 %)",
    "samme absolutte afvigelse (fx 30) fylder forholdsmæssigt meget mindre, når modelværdien er stor (30 ud af 2.000 = 1,5 %), end når den er lille (30 ud af 200 = 15 %) — det er netop derfor en RELATIV afvigelse ofte er mere informativ end en absolut",
    "formlen er ikke defineret, når modelværdien er 0 (division med 0)",
  ],
  formulasTaught: ["r = y_obs/y_model − 1"],
  notationTaught: ["r (relativ afvigelse)"],
  calculationMethodsTaught: ["dividere den observerede værdi med modelværdien, trække 1 fra, og omregne til procent"],
  workedExamples: [
    "arrangement: model forventer 200, observeret 230: r=230/200−1=1,15−1=0,15=15 % (over modellen)",
    "et andet arrangement: model forventer 200, observeret 170: r=170/200−1=0,85−1=−0,15=−15 % (under modellen)",
    "en model på 80, observation 84: r=84/80−1=1,05−1=0,05=5 %",
  ],
  prerequisiteConcepts: ["absolut afvigelse (HF-MAT-C-13-08)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne den relative afvigelse r=y_obs/y_model−1 for en given x_0, og omregne til procent", "afgøre, om en observation ligger over eller under en modelværdi, ud fra fortegnet på r"],
  compatibleFamilyIds: ["regression.deviation.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_09);

export default context_hf_mat_c_13_09;
