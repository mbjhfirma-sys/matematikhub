import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-05 ("Beregning af startkapital",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme den oprindelige kapital, når slutkapitalen, renten og antallet af terminer er kendt. Eleven skal kunne anvende den omskrevne formel K_0=K/(1+r)^n.",
  definitions: [
      "Startkapitalen kan findes ud fra slutkapitalen ved at dividere med fremskrivningsfaktoren opløftet i antallet af terminer: K_0 = K/(1+r)^n.",
    ],
  conceptsIntroduced: [
      "Omskrivning af kapitalfremskrivningsformlen til at isolere K_0",
      "Hvorfor man dividerer med HELE produktet (faktoren opløftet i n), ikke blot trækker n gange renten fra - fordi fremgangsretningen multiplicerede med den samme faktor n gange, så den omvendte retning skal ophæve hele produktet",
      "Krydskontrol ved at gå baglæns på tidslinjen ét trin ad gangen",
    ],
  formulasTaught: [
      "K_0 = K / (1+r)^n",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "Direkte anvendelse af K_0=K/(1+r)^n for at finde startkapitalen",
      "Krydskontrol ved at gå baglæns termin for termin fra K til K_0",
    ],
  workedExamples: [
      "K=1210 kr, r=0,10, n=2: faktor=1,10^2=1,21 -> K_0=1210/1,21=1000 kr, krydskontrolleret baglæns (1210 -> 1100 -> 1000)",
      "K=1157,625 kr (uafrundet), r=0,05, n=3: faktor=1,05^3=1,157625 -> K_0=1157,625/1,157625=1000 kr, med eksplicit forklaring på hvorfor man dividerer med hele produktet og ikke blot trækker 3·5 % fra",
    ],
  prerequisiteConcepts: [
      "Kapitalfremskrivningsformlen K=K_0(1+r)^n (HF-MAT-C-08-03)",
      "Udledningen af formlen via gentagen multiplikation (HF-MAT-C-08-04)",
    ],
  excludedConcepts: [
      "Isolering af renten r (hører til HF-MAT-C-08-06)",
      "Isolering af antallet af terminer n (hører til HF-MAT-C-08-07)",
    ],
  expectedAbilities: [
      "Kan anvende K_0=K/(1+r)^n til at finde startkapitalen ud fra slutkapital, rente og antal terminer",
      "Kan forklare hvorfor man dividerer med hele produktet (1+r)^n og ikke trækker n gange renten fra",
      "Kan krydskontrollere resultatet ved at gå baglæns termin for termin",
    ],
  compatibleFamilyIds: [
      "interest-formula.find-starting-capital.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_05);

export default context_hf_mat_c_08_05;
