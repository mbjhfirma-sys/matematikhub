import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-04 ("Annuitetslån", chapter
 * "Supplerende stof") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_24_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå princippet bag et lån med faste ydelser. Eleven skal kunne undersøge sammenhængen mellem hovedstol, rente, løbetid og ydelse samt fortolke en simpel amortisationstabel.",
  definitions: [
    "annuitetslån: et lån, hvor ydelsen er den SAMME i hver termin",
    "amortisationstabel: en tabel, der viser, hvordan et lån afvikles betaling for betaling (restgæld, rente, ydelse, afdrag)",
  ],
  conceptsIntroduced: [
    "den faste ydelse beregnes med formlen y = G·r/(1−(1+r)^−n)",
    "selv med en fast ydelse falder rentebetalingen, mens afdraget tilsvarende stiger, efterhånden som restgælden falder",
    "en længere løbetid med samme rente og hovedstol giver normalt en mindre ydelse, men flere perioder med renter",
  ],
  formulasTaught: ["y = G · r / (1 − (1+r)^−n)"],
  notationTaught: ["G (hovedstol)", "r (rentesatsen)", "n (antal terminer)", "y (ydelsen)"],
  calculationMethodsTaught: ["beregne den faste ydelse med formlen, inklusive den negative eksponent (omvendt værdi af potensen)", "opstille og aflæse en amortisationstabel år for år"],
  workedExamples: [
    "Lån 10.000 kr., rente 5 % pr. år, løbetid 3 år. Ydelse y=10.000·0,05/(1−1,05^−3)≈3.672,09 kr. År 1: rente=500, afdrag≈3.172,09, restgæld efter≈6.827,91. År 2: rente≈341,40, afdrag≈3.330,69, restgæld efter≈3.497,22. År 3: rente≈174,86, restgæld efter≈0 (uafrundet).",
  ],
  prerequisiteConcepts: ["HF-MAT-C-24-02 (lån, renter og afdrag)", "HF-MAT-C-24-03 (annuitetsopsparing)", "HF-MAT-C-03 (potenser, negativ eksponent)"],
  excludedConcepts: ["gebyrer", "variabel rente"],
  expectedAbilities: ["beregne den faste ydelse for et annuitetslån", "beregne og fortolke rente/afdrag/restgæld for et givet år i amortisationstabellen"],
  compatibleFamilyIds: ["annuity.loan-payment.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_04);

export default context_hf_mat_c_24_04;
