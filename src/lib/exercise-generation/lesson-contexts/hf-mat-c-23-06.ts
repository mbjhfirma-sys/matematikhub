import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-06 ("Undersøgende matematik",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne undersøge matematiske sammenhænge ved at variere værdier, sammenligne resultater og formulere formodninger. Eleven skal kunne anvende tabeller, grafer og geometriske figurer til at undersøge, om et matematisk mønster ser ud til at gælde generelt.",
  definitions: [
      "formodning: en matematisk idé, man tror gælder, fordi systematiske undersøgelser peger på den — men som endnu ikke er bevist generelt",
    ],
  conceptsIntroduced: [
      "undersøgende matematik: variere noget systematisk (f.eks. en skalafaktor), registrere resultater i en tabel, og formulere en formodning",
      "når en figur forstørres med en positiv faktor k, ændres arealet med k² — en formodning, der kan efterprøves med nye skalafaktorer og begrundes generelt, fordi både grundlinje og højde ganges med k",
    ],
  formulasTaught: [
      "A(k) = A₀·k² for en figur skaleret med faktor k (areal-skaleringsformodning)",
    ],
  notationTaught: [
      "k for skalafaktor",
    ],
  calculationMethodsTaught: [
      "opstille en tabel over skalafaktor og areal, og genkende et k²-mønster",
    ],
  workedExamples: [
      "retvinklet trekant med kateter 3 og 4 cm, areal 6 cm²: k=1→6, k=2→24, k=3→54, k=½→1,5; areal/6 giver 1, 4, 9, ¼ — netop k²",
      "efterprøvning ved k=4: forventet areal 6·16=96; faktiske kateter 12 og 16 giver areal ½·12·16=96, hvilket bekræfter formodningen",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-15 (ensvinklede trekanter)",
      "HF-MAT-C-14 (grundlæggende geometri)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "opstille en tabel ved systematisk variation, formulere en formodning fra mønsteret, og begrunde formodningen generelt via arealformlen",
    ],
  compatibleFamilyIds: [
      "similar-triangles.scale-perimeter-area.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_06);

export default context_hf_mat_c_23_06;
