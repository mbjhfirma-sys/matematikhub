import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-07 ("Procentvis stigning og fald",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne slutværdien efter en procentvis stigning eller et procentvist fald ved hjælp af S=B·(1+r)=B·F. Eleven skal kunne anvende metoden på blandt andet priser, lønninger, befolkningstal og andre praktiske størrelser.",
  definitions: [
      "Slutværdien S efter en procentvis ændring af begyndelsesværdien B findes som S = B · (1+r) = B · F.",
    ],
  conceptsIntroduced: [
      "Anvendelse af fremskrivningsfaktoren til direkte at beregne en slutværdi S fra en begyndelsesværdi B",
      "Krydskontrol af et direkte faktor-resultat via en alternativ opdelingsmetode (f.eks. 10 %+30 %+5 %-dekomponering)",
      "Skelnen mellem hvad opgaven faktisk spørger om: selve ændringsbeløbet (f.eks. rabatten) eller den resulterende nye størrelse (f.eks. den nye pris)",
    ],
  formulasTaught: [
      "S = B · (1 + r) = B · F",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "Direkte anvendelse af S = B·F til vilkårlige praktiske størrelser (priser, lønninger, befolkningstal)",
      "Krydskontrol af resultatet via en opdeling i kendte dele (f.eks. 10 %+30 %+5 %)",
    ],
  workedExamples: [
      "800 kr med +12 % (F=1,12) -> 896 kr",
      "800 kr med -12 % (F=0,88) -> 704 kr",
      "Befolkning på 10.000 med faktor 1,03 -> 10.300",
      "Cykel til 2400 kr med -35 % (F=0,65) -> 1560 kr, krydskontrolleret via 10 %+30 %+5 %-dekomponering (840 kr rabat), med eksplicit skelnen mellem rabatbeløbet (840 kr) og den nye pris (1560 kr)",
    ],
  prerequisiteConcepts: [
      "Fremskrivningsfaktoren F = 1+r (HF-MAT-C-07-06)",
    ],
  excludedConcepts: [
      "Beregning af selve vækstraten r ud fra B og S (hører til HF-MAT-C-07-08)",
      "Gentagne/sammensatte procentvise ændringer over flere trin (hører til HF-MAT-C-07-09)",
    ],
  expectedAbilities: [
      "Kan beregne slutværdien S ud fra en begyndelsesværdi B og en given procentvis stigning eller fald",
      "Kan afgøre hvilken værdi (ændringsbeløb eller slutværdi) en given opgave faktisk efterspørger",
      "Kan krydskontrollere et S = B·F-resultat via en alternativ opdelingsmetode",
    ],
  compatibleFamilyIds: [
      "percentage-change.apply-factor.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_07);

export default context_hf_mat_c_07_07;
