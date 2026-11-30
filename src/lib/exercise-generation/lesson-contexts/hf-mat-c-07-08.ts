import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-08 ("Beregning af procentvis ændring",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne den relative ændring mellem en begyndelsesværdi og en slutværdi ved hjælp af r=S/B-1. Eleven skal kunne omregne resultatet til procent og afgøre, om ændringen er en stigning eller et fald.",
  definitions: [
      "Den relative (procentvise) ændring fra B til S findes som r = S/B - 1.",
    ],
  conceptsIntroduced: [
      "Beregning af vækstraten r direkte fra en begyndelsesværdi B og en slutværdi S",
      "Skelnen mellem den absolutte ændring (S - B) og den relative ændring (r = S/B - 1)",
      "Nævneren (basen) skifter afhængigt af retningen: at gå fra 300 kr tilbage til 250 kr er IKKE blot det omvendte fortegn af at gå fra 250 til 300 kr, fordi man i returretningen deler med den NYE base (300, ikke 250)",
    ],
  formulasTaught: [
      "r = S/B - 1",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "Direkte anvendelse af r = S/B - 1 til at finde den procentvise ændring mellem to kendte værdier",
      "Genberegning af den relative ændring i den modsatte retning ved at bytte om på hvilken værdi der er den nye base",
    ],
  workedExamples: [
      "250 kr -> 300 kr: absolut ændring 50 kr, relativ ændring r = 50/250 = 0,20 = +20 %",
      "300 kr -> 250 kr (den modsatte retning): r = 250/300 - 1 ≈ -16,7 %, IKKE -20 %",
      "500 kr -> 400 kr er -20 %, men 400 kr -> 500 kr (samme absolutte ændring på 100 kr) er +25 %, fordi nævneren (basen) er forskellig",
    ],
  prerequisiteConcepts: [
      "Fremskrivningsfaktoren og S = B·(1+r) (HF-MAT-C-07-06, HF-MAT-C-07-07)",
      "Vækstraten r (HF-MAT-C-07-05)",
    ],
  excludedConcepts: [
      "Beregning af en slutværdi ud fra en given vækstrate (hører til HF-MAT-C-07-07)",
      "Gentagne procentvise ændringer (hører til HF-MAT-C-07-09)",
      "Procentpoint-begrebet (hører til HF-MAT-C-07-10)",
    ],
  expectedAbilities: [
      "Kan beregne den relative procentvise ændring r = S/B - 1 ud fra en begyndelsesværdi og en slutværdi",
      "Kan afgøre om en beregnet ændring er en stigning eller et fald",
      "Kan forklare hvorfor samme absolutte ændring kan give forskellige procentvise ændringer afhængigt af retning/base",
    ],
  compatibleFamilyIds: [
      "percentage-change.find-rate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_08);

export default context_hf_mat_c_07_08;
