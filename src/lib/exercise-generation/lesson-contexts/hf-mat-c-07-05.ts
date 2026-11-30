import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-05 ("Vækstrate",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå sammenhængen mellem en procentvis ændring og vækstraten r. Eleven skal kunne anvende r=p/100 og forstå, at positive vækstrater beskriver stigninger, mens negative vækstrater beskriver fald.",
  definitions: [
      "Vækstraten r er den procentvise ændring udtrykt som decimaltal: r = p/100.",
      "En positiv vækstrate (r > 0) beskriver en stigning; en negativ vækstrate (r < 0) beskriver et fald.",
    ],
  conceptsIntroduced: [
      "Vækstraten r som decimaltals-repræsentation af en procentvis ændring",
      "Fortegnets betydning: r>0 = stigning, r<0 = fald, r=0 = ingen ændring",
      "Skelnen mellem den relative (enhedsløse) vækstrate og den absolutte ændring (i samme enhed som beløbet)",
    ],
  formulasTaught: [
      "r = p/100",
    ],
  notationTaught: [
      "Bogstavet r som standardbetegnelse for vækstraten",
    ],
  calculationMethodsTaught: [
      "Omregning fra en procentvis stigning/fald til vækstraten r (med fortegn)",
      "Beregning af den absolutte ændring (kr/stk/etc.) ud fra r og en given størrelse",
    ],
  workedExamples: [
      "200 kr med +10 % -> r = 0,10 -> ændring +20 kr -> 220 kr",
      "200 kr med -10 % -> r = -0,10 -> ændring -20 kr -> 180 kr",
      "r = 0,035 svarer til en stigning på 3,5 %",
      "400 kr med r = -0,075 -> ændring -30 kr -> 370 kr (samt r=0,04 og r=0 som yderligere eksempler på samme 400 kr-base)",
    ],
  prerequisiteConcepts: [
      "Beregning af en procentdel af en størrelse (HF-MAT-C-07-02)",
      "Beregning af den oprindelige størrelse (HF-MAT-C-07-04)",
    ],
  excludedConcepts: [
      "Fremskrivningsfaktoren F = 1+r som selvstændigt begreb (hører til HF-MAT-C-07-06)",
      "Anvendelse af r til direkte at beregne en slutværdi via S=B·(1+r) (hører til HF-MAT-C-07-07)",
    ],
  expectedAbilities: [
      "Kan omregne en procentvis stigning/fald til vækstraten r med korrekt fortegn",
      "Kan beregne den absolutte ændring (i kr. eller anden enhed) ud fra r og en given størrelse",
      "Kan forklare forskellen mellem den relative vækstrate og den absolutte ændring",
    ],
  compatibleFamilyIds: [
      "percentage-rate.growth-rate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_05);

export default context_hf_mat_c_07_05;
