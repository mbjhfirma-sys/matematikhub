import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-02 ("Lån, renter og afdrag",
 * chapter "Supplerende stof") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_24_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå forskellen mellem renter, afdrag, ydelse og restgæld. Eleven skal kunne følge udviklingen i et simpelt lån og forstå, hvordan rentetilskrivninger og tilbagebetalinger påvirker restgælden.",
  definitions: [
    "hovedstol: det oprindelige lånebeløb",
    "restgæld: det beløb, der stadig skyldes på et bestemt tidspunkt",
    "rente: prisen for at have lånt pengene i perioden, beregnet af restgælden",
    "ydelse: den samlede betaling, der foretages i en periode",
    "afdrag: den del af ydelsen, der reducerer restgælden (ydelse minus rente)",
  ],
  conceptsIntroduced: [
    "renten beregnes altid af restgælden VED PERIODENS BEGYNDELSE, ikke af det oprindelige lånebeløb",
    "når restgælden falder, falder rentebeløbet, og afdraget (ved en fast ydelse) bliver derfor større",
    "restgæld efter en periode = restgæld før perioden · (1+r) − ydelsen",
    "hvis ydelsen er mindre end den tilskrevne rente, kan gælden vokse i stedet for at falde",
  ],
  formulasTaught: ["afdrag = ydelse − rente", "ny restgæld = gammel restgæld − afdrag", "ny restgæld = gammel restgæld · (1+r) − ydelse"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne renten af den AKTUELLE restgæld", "udlede afdraget som ydelse minus rente", "opdatere restgælden periode for periode"],
  workedExamples: [
    "Lån 10.000 kr., rente 1 % pr. måned, ydelse 1.100 kr. Måned 1: rente=100, afdrag=1.000, restgæld efter=9.000. Måned 2: rente=90, afdrag=1.010, restgæld efter=7.990.",
  ],
  prerequisiteConcepts: ["HF-MAT-C-08 (rentesregning)"],
  excludedConcepts: ["gebyrer", "ændrede renter over tid"],
  expectedAbilities: ["splitte en given ydelse i rente og afdrag for en given periode", "beregne restgælden efter en eller flere perioders betaling"],
  compatibleFamilyIds: ["loan.interest-principal-split.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_02);

export default context_hf_mat_c_24_02;
