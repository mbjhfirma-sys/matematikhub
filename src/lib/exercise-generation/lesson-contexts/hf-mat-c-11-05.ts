import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-05 ("Sammenhæng mellem
 * fremskrivningsfaktor og vækstrate", chapter "Eksponentielle
 * funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. Same reuse investigation and conclusion as
 * HF-MAT-C-11-02 — this is the SAME a↔r formula (indeed the manuscript
 * teaches the identical a=1+r / r=a-1 relationship a second time, now
 * with explicit sign-handling examples), so it is intended to be covered
 * by the SAME `exponential-function.growth-factor.v1` family, extended
 * (supportedLessonCodes), not a second near-duplicate family.
 */
const context_hf_mat_c_11_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne omregne mellem fremskrivningsfaktoren a og vækstraten r ved hjælp af a=1+r og r=a-1. Eleven skal kunne fortolke vækstraten som en procentvis stigning eller et procentvist fald.",
  definitions: [
    "vækstraten r er den procentvise ændring udtrykt som decimaltal — positiv ved stigning, negativ ved fald",
    "fremskrivningsfaktoren og vækstraten hænger sammen ved a=1+r (og dermed r=a-1)",
  ],
  conceptsIntroduced: [
    "en stigning på 15 %: r=0,15, a=1+0,15=1,15",
    "et fald på 15 %: r=-0,15 (negativt fortegn), a=1+(-0,15)=1-0,15=0,85",
    "givet a, findes r ved at trække 1 fra: r=a-1 — man må IKKE læse decimalerne i a direkte som 'procent fald' (a=0,965 betyder IKKE 96,5 % fald, men r=0,965-1=-0,035, altså 3,5 % fald)",
  ],
  formulasTaught: ["a = 1 + r", "r = a - 1"],
  notationTaught: ["r (vækstrate)", "a (fremskrivningsfaktor)"],
  calculationMethodsTaught: [
    "omregne en kendt procentvis ændring til vækstraten r (som decimaltal, med fortegn) og derefter til fremskrivningsfaktoren a=1+r",
    "omregne en kendt fremskrivningsfaktor til vækstraten ved at trække 1 fra, og derefter til procent ved at gange med 100",
  ],
  workedExamples: [
    "500 kr. stiger 15 %: r=0,15, a=1,15, ny pris 500·1,15=575 kr.",
    "500 kr. falder 15 %: r=-0,15, a=1+(-0,15)=0,85, ny pris 500·0,85=425 kr.",
    "a=1,042: r=1,042-1=0,042=4,2 % stigning",
    "a=0,965: r=0,965-1=-0,035=-3,5 %, altså et fald på 3,5 % (IKKE 96,5 % fald)",
  ],
  prerequisiteConcepts: ["fremskrivningsfaktoren a (HF-MAT-C-11-02)"],
  excludedConcepts: ["beregning af a ud fra to punkter — HF-MAT-C-11-09"],
  expectedAbilities: ["omregne mellem vækstraten r og fremskrivningsfaktoren a i begge retninger, med korrekt fortegn", "fortolke en given a eller r som en bestemt procentvis stigning eller fald"],
  compatibleFamilyIds: ["exponential-function.growth-factor.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_05);

export default context_hf_mat_c_11_05;
