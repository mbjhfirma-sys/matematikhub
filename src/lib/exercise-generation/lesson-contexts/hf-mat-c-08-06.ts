import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-06 ("Beregning af renten",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme renten, når startkapital, slutkapital og antal terminer er kendt. Eleven skal forstå sammenhængen mellem kapitalens samlede vækst og væksten pr. termin og kunne anvende r=nte-rod(K/K_0)-1.",
  definitions: [
      "Renten pr. termin kan findes ud fra slutkapital, startkapital og antal terminer ved at tage den n-te rod af forholdet K/K_0 og trække 1 fra: r = (K/K_0)^(1/n) - 1.",
    ],
  conceptsIntroduced: [
      "Isolering af renten r via n-te rod, når n er kendt",
      "Den samlede fremskrivningsfaktor over flere terminer er ikke det samme som faktoren for én termin - man skal finde den n-te rod, ikke blot dividere den samlede ændring med n",
      "Negativ rente (faldende kapital) håndteres ved den samme metode, blot med en faktor mindre end 1",
      "Metoden kræver positive kapitaler og mindst én termin",
    ],
  formulasTaught: [
      "r = (K/K_0)^(1/n) - 1",
    ],
  notationTaught: [
      "n-te rod-notation anvendt på forholdet K/K_0",
    ],
  calculationMethodsTaught: [
      "Beregning af den samlede fremskrivningsfaktor K/K_0 over n terminer",
      "Udtræk af den n-te rod af den samlede faktor for at finde faktoren for én termin",
      "Omregning fra én-termins-faktoren til renten r ved at trække 1 fra og derefter til procent",
    ],
  workedExamples: [
      "1000 kr vokset til 1210 kr over 2 år: 1210/1000=1,21 -> kvadratrod(1,21)=1,10 -> r=0,10=10 %, krydskontrolleret (1000·1,10=1100, 1100·1,10=1210)",
      "800 kr faldet til 648 kr over 2 terminer: 648/800=0,81 -> kvadratrod(0,81)=0,9 -> r=-0,10=-10 % pr. termin, krydskontrolleret (800·0,9=720, 720·0,9=648), med eksplicit advarsel mod fejlen at dividere den samlede ændring (19 %) med 2",
    ],
  prerequisiteConcepts: [
      "Kapitalfremskrivningsformlen K=K_0(1+r)^n (HF-MAT-C-08-03)",
      "Kvadratrod og n-te rod af et tal (forudsat fra tidligere matematikundervisning)",
    ],
  excludedConcepts: [
      "Isolering af antallet af terminer n (hører til HF-MAT-C-08-07)",
      "Omregning mellem renter over forskellige terminslængder (f.eks. månedlig/årlig) (hører til HF-MAT-C-08-08)",
    ],
  expectedAbilities: [
      "Kan beregne renten pr. termin ud fra startkapital, slutkapital og antal terminer via n-te rod",
      "Kan forklare hvorfor den samlede ændring over flere terminer ikke må divideres jævnt med antallet af terminer for at finde renten pr. termin",
      "Kan anvende metoden både på en vækst- og en faldsituation",
    ],
  compatibleFamilyIds: [
      "interest-formula.find-rate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_06);

export default context_hf_mat_c_08_06;
