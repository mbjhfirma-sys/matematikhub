import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-07 ("Observeret værdi og
 * modelværdi", chapter "Regression og matematisk modellering") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no
 * independent human educator review has happened yet — do not change
 * this to "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.deviation.v1`) — intended to be covered together with
 * HF-MAT-C-13-08/13-09 by that one family (all three share the EXACT
 * same scenario shape: a linear model plus one observed data point),
 * since this lesson's own "find y_model" is the necessary first step
 * both of those lessons' own abilities build on directly.
 */
const context_hf_mat_c_13_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå forskellen mellem en faktisk målt eller observeret værdi og en værdi beregnet ud fra en matematisk model. Eleven skal kunne bestemme modelværdien ved hjælp af y_model=f(x_0).",
  definitions: [
    "en observeret værdi (y_obs) er et tal, vi har målt eller registreret i virkeligheden",
    "en modelværdi (y_model) er et tal, vi har BEREGNET ved at indsætte en bestemt x-værdi (x_0) i modellens forskrift: y_model=f(x_0)",
  ],
  conceptsIntroduced: [
    "y_obs og y_model er typisk FORSKELLIGE tal for samme x — det er IKKE en regnefejl; modellen beskriver den overordnede udvikling, og enkelte observationer kan ligge over eller under den",
    "det lille '0' i x_0 er et indeks (en MÆRKNING af, hvilken bestemt x-værdi vi undersøger), ikke en besked om, at x skal være nul",
    "man kan beregne en modelværdi for et x_0, der IKKE har nogen tilsvarende observation i tabellen — men så kan man naturligvis ikke sammenligne den med en observeret værdi, da ingen findes",
  ],
  formulasTaught: ["y_model = f(x_0)"],
  notationTaught: ["y_obs", "y_model", "x_0"],
  calculationMethodsTaught: ["indsætte en given x_0 i modellens forskrift for at finde modelværdien y_model"],
  workedExamples: [
    "træningscenter, f(x)=10x+100; måned 1 har y_obs=113, og y_model=f(1)=10·1+100=110",
    "måned 2 har y_obs=119, og y_model=f(2)=10·2+100=120 — her ligger observationen UNDER modellen",
  ],
  prerequisiteConcepts: ["lineær regression (HF-MAT-C-13-04)"],
  excludedConcepts: ["at beregne selve AFVIGELSEN mellem y_obs og y_model — HF-MAT-C-13-08/13-09"],
  expectedAbilities: ["beregne modelværdien y_model=f(x_0) for en given x_0 og et givet lineært model", "skelne klart mellem en observeret værdi og en modelværdi i en besvarelse"],
  compatibleFamilyIds: ["regression.deviation.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_07);

export default context_hf_mat_c_13_07;
