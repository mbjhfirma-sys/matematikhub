import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-01 ("Budget og privatøkonomi",
 * chapter "Supplerende stof") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_24_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille et simpelt privatøkonomisk budget med indtægter, faste udgifter og variable udgifter. Eleven skal kunne beregne rådighedsbeløb og undersøge konsekvenserne af ændringer i budgettet ved hjælp af procentregning og lineære modeller.",
  definitions: [
    "budget: en plan over forventede indtægter og udgifter i en bestemt periode",
    "faste udgifter: udgifter, som i budgettet regnes som de samme fra måned til måned (f.eks. husleje, forsikringer, abonnementer)",
    "variable udgifter: udgifter, hvis størrelse kan ændre sig (f.eks. mad, transport)",
    "rådighedsbeløb: det, der er tilbage af indtægten, når udgifterne er trukket fra",
  ],
  conceptsIntroduced: [
    "rådighedsbeløb efter faste udgifter findes ved indtægt minus summen af de faste udgifter",
    "rådighedsbeløb efter alle udgifter findes ved at trække summen af de variable udgifter fra rådighedsbeløbet efter faste udgifter",
    "en procentvis stigning i en enkelt udgiftspost (f.eks. husleje) reducerer rådighedsbeløbet med selve STIGNINGEN, ikke med hele den nye udgift",
    "en udgift kan beskrives med en lineær model (fast beløb plus pris pr. enhed), f.eks. T(x)=200+30x for transport",
  ],
  formulasTaught: ["rådighedsbeløb = indtægt − faste udgifter − variable udgifter", "T(x) = startbeløb + pris_pr_enhed · x"],
  notationTaught: [],
  calculationMethodsTaught: [
    "sammenlægge flere udgiftsposter og trække summen fra indtægten",
    "beregne en ny udgift efter en procentvis stigning (gange med (1+procent/100)) og finde den resulterende ændring i rådighedsbeløbet",
    "evaluere en lineær udgiftsmodel ved en given x-værdi",
  ],
  workedExamples: [
    "Indtægt 12.000 kr., faste udgifter husleje 5.000 + forsikringer 400 + abonnementer 300 = 5.700, rådighedsbeløb efter faste udgifter = 6.300. Variable udgifter mad 2.500 + transport 800 + andre 1.000 = 4.300, rådighedsbeløb efter alle udgifter = 2.000. Huslejen stiger 5 %: 5.000·1,05=5.250, en stigning på 250 kr., så det nye rådighedsbeløb bliver 2.000−250=1.750 kr. Transportmodel T(x)=200+30x: T(20)=800, T(25)=950.",
  ],
  prerequisiteConcepts: ["HF-MAT-C-07 (procentregning)", "HF-MAT-C-10 (lineære funktioner)"],
  excludedConcepts: [],
  expectedAbilities: ["opstille og beregne et rådighedsbeløb fra indtægt og flere navngivne udgiftsposter", "beregne den nye rådighedsbeløb-konsekvens af en procentvis ændring i en enkelt udgiftspost"],
  compatibleFamilyIds: ["budget.disposable-income.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_01);

export default context_hf_mat_c_24_01;
