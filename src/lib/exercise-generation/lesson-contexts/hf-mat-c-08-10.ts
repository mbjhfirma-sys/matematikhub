import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-10 ("Sammenligning af to opsparinger",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille to modeller for opsparinger med forskellige startkapitaler og renter. Eleven skal kunne løse en ligning mellem modellerne og forklare, hvornår opsparingerne har samme størrelse, og hvilken der efterfølgende er størst.",
  definitions: [
      "To opsparinger med forskellige startkapitaler og renter kan sammenlignes ved at opstille hver sin kapitalfunktion A(n) og B(n) og undersøge, hvor de er lige store og hvilken der er størst derefter.",
    ],
  conceptsIntroduced: [
      "Opstilling af to parallelle kapitalfunktioner A(n)=A_0(1+r_A)^n og B(n)=B_0(1+r_B)^n med forskellige parametre",
      "Løsning af ligningen A(n)=B(n) for n (digitalt) for at finde det matematiske skæringspunkt mellem de to modeller",
      "Skelnen mellem det kontinuerlige matematiske skæringspunkt (et ikke-heltalligt n) og det første FAKTISKE heltallige terminstidspunkt, hvor den ene konto reelt har overhalet den anden",
      "Langsigtet opførsel: den konto med den højeste fremskrivningsfaktor vil uundgåeligt blive størst til sidst, uanset startforskellen",
    ],
  formulasTaught: [
      "A(n) = A_0 · (1+r_A)^n",
      "B(n) = B_0 · (1+r_B)^n",
    ],
  notationTaught: [
      "Funktionsnotation A(n) og B(n) for to sideløbende kapitalmodeller",
    ],
  calculationMethodsTaught: [
      "Opstilling af to kapitalfunktioner for to konti med forskellige startkapitaler og renter",
      "Opstilling og digital løsning af ligningen A(n)=B(n) for at finde det matematiske skæringstidspunkt",
      "Undersøgelse af de faktiske hele terminer omkring det matematiske skæringspunkt for at finde det første hele tidspunkt, hvor den ene konto reelt er størst",
    ],
  workedExamples: [
      "Konto A: 1000 kr @5 %/år; konto B: 900 kr @10 %/år. Tabel viser A størst ved år 0, 1, 2; ligningen 1000·1,05^n=900·1,10^n løses digitalt til n≈2,26; ved hele terminer er A stadig størst efter 2 år (1102,50 vs. 1089 kr), men B er størst efter 3 år (1197,90 vs. 1157,63 kr)",
      "Konto C: 1000 kr @10 %/år; konto D: 1150 kr @2 %/år. Efter 1 år: C=1100, D=1173 (D størst); efter 2 år: C=1210, D=1196,46 (C størst); det kontinuerlige skæringspunkt ligger mellem år 1 og år 2, men det første faktiske heltallige kontotidspunkt, hvor C har overhalet D, er efter 2 rentetilskrivninger",
    ],
  prerequisiteConcepts: [
      "Kapitalfremskrivningsformlen K=K_0(1+r)^n (HF-MAT-C-08-03)",
      "Løsning af en ligning for n med et digitalt værktøj (HF-MAT-C-08-07)",
    ],
  excludedConcepts: [
      "Negativ rente i en enkelt model (hører til HF-MAT-C-08-09, selvom en af de to sammenlignede konti i princippet kunne have negativ rente)",
    ],
  expectedAbilities: [
      "Kan opstille to kapitalfunktioner for to opsparinger med forskellige startkapitaler og renter",
      "Kan opstille og løse ligningen mellem de to modeller for at finde skæringstidspunktet",
      "Kan skelne mellem det matematiske (kontinuerlige) skæringspunkt og det første faktiske hele terminstidspunkt, og forklare hvilken konto der er størst på lang sigt",
    ],
  compatibleFamilyIds: [
      "interest-compare.two-accounts.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_10);

export default context_hf_mat_c_08_10;
