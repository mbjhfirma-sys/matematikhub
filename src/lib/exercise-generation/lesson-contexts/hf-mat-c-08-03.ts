import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-03 ("Kapitalfremskrivningsformlen",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå og kunne anvende formlen K=K_0(1+r)^n. Eleven skal kende betydningen af slutkapitalen K, startkapitalen K_0, renten r og antallet af rentetilskrivninger n. Eleven skal kunne beregne kapitalens størrelse efter et bestemt antal terminer.",
  definitions: [
      "Kapitalfremskrivningsformlen: K = K_0 · (1+r)^n, hvor K er slutkapitalen, K_0 startkapitalen, r renten pr. termin (decimaltal) og n antallet af rentetilskrivninger.",
    ],
  conceptsIntroduced: [
      "Den lukkede formel K=K_0(1+r)^n som generalisering af den sekventielle år-for-år beregning",
      "n=0 giver K=K_0 (faktoren opløftet i 0 er 1), svarende til \"ingen rente tilskrevet endnu\"",
      "Skelnen mellem at spørge efter slutkapitalen K og at spørge efter selve rentegevinsten (K - K_0)",
    ],
  formulasTaught: [
      "K = K_0 · (1+r)^n",
    ],
  notationTaught: [
      "K, K_0, r, n som standardbetegnelser i kapitalfremskrivningsformlen",
    ],
  calculationMethodsTaught: [
      "Direkte anvendelse af K=K_0(1+r)^n for et givet antal terminer n",
      "Krydskontrol af et formel-resultat mod en sekventiel år-for-år beregning",
      "Udtræk af selve rentegevinsten ved at subtrahere K_0 fra den beregnede K, når opgaven spørger om gevinsten",
    ],
  workedExamples: [
      "2000 kr @5 %/3 år: 1,05^3 = 1,157625 -> 2315,25 kr, krydskontrolleret år for år (2100 -> 2205 -> 2315,25)",
      "3000 kr @4 %/5 år: faktor ≈1,21665 -> ≈3649,96 kr, med eksplicit note om at selve rentegevinsten (≈649,96 kr) kræver en yderligere subtraktion af K_0, hvis det er det, opgaven spørger om",
    ],
  prerequisiteConcepts: [
      "Rentes rente-effekten og år-for-år udvikling (HF-MAT-C-08-02)",
      "Fremskrivningsfaktoren F=1+r (HF-MAT-C-07-06)",
    ],
  excludedConcepts: [
      "Udledning af formlen trin for trin (hører til HF-MAT-C-08-04)",
      "Isolering af K_0, r eller n (hører til HF-MAT-C-08-05, 08-06, 08-07)",
    ],
  expectedAbilities: [
      "Kan anvende K=K_0(1+r)^n til at beregne slutkapitalen for et givet antal terminer",
      "Kan skelne mellem slutkapitalen K og selve rentegevinsten (K-K_0), og afgøre hvilken opgaven efterspørger",
      "Kan krydskontrollere et formel-resultat mod en sekventiel beregning",
    ],
  compatibleFamilyIds: [
      "interest-formula.capital-growth.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_03);

export default context_hf_mat_c_08_03;
