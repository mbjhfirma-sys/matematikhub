import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-09 ("Negativ rente",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvordan en kapital udvikler sig ved en fast negativ rente. Eleven skal kunne opstille en model med en fremskrivningsfaktor mellem 0 og 1, beregne kapitalens fald og bestemme, hvornår kapitalen kommer under en bestemt grænse.",
  definitions: [
      "Negativ rente betyder, at kapitalen bliver mindre ved hver rentetilskrivning; fremskrivningsfaktoren F=1+r ligger da mellem 0 og 1, når r er mellem -100 % og 0 %.",
    ],
  conceptsIntroduced: [
      "Samme model K(n)=K_0·(1+r)^n anvendt med en negativ rente r (fremskrivningsfaktor mellem 0 og 1)",
      "Faldet i kroner bliver mindre fra termin til termin, fordi procenten beregnes af en stadig mindre kapital, selv ved en konstant procentvis fald-rate",
      "Bestemmelse af det første hele antal terminer, hvor kapitalen er kommet under en given grænse, ved at beregne og sammenligne kapitalen ved de hele terminer omkring det digitalt fundne (ikke-heltallige) n",
      "Kapitalen bliver mindre, men forbliver positiv (går ikke negativ) ved gentagen multiplikation med en faktor mellem 0 og 1",
    ],
  formulasTaught: [
      "K(n) = K_0 · (1+r)^n, med r < 0",
    ],
  notationTaught: [
      "K(n) som funktionsnotation for kapitalen efter n terminer",
    ],
  calculationMethodsTaught: [
      "Opstilling af modellen K(n)=K_0(1+r)^n for en negativ rente",
      "Løsning af ligningen K_0(1+r)^n=grænse for n digitalt, og undersøgelse af de hele terminer omkring resultatet for at finde det første hele n, der opfylder betingelsen",
    ],
  workedExamples: [
      "1000 kr med r=-5 %/år: F=0,95 -> 950 kr efter år 1, 902,50 kr efter år 2 (fald på 50 kr og derefter 47,50 kr - faldet i kroner mindskes)",
      "1000 kr med r=-5 %/år, grænse 800 kr: digital løsning giver n≈4,35; kontrol viser 814,51 kr efter 4 år og 773,78 kr efter 5 år -> kapitalen kommer under 800 kr efter 5 rentetilskrivninger",
      "500 kr med r=-20 %/år (F=0,8): 500 -> 400 -> 320 -> 256 kr over 3 år, med forklaring på hvorfor faldet i kroner ikke er konstant, og bestemmelse af at kapitalen først kommer under 300 kr efter år 3",
    ],
  prerequisiteConcepts: [
      "Kapitalfremskrivningsformlen K=K_0(1+r)^n (HF-MAT-C-08-03)",
      "Vækstraten r med negativt fortegn (HF-MAT-C-07-05)",
    ],
  excludedConcepts: [
      "Sammenligning af to forskellige opsparinger/konti (hører til HF-MAT-C-08-10)",
      "Omregning mellem terminslængder (hører til HF-MAT-C-08-08)",
    ],
  expectedAbilities: [
      "Kan opstille modellen K(n)=K_0(1+r)^n for en kapital med fast negativ rente",
      "Kan beregne kapitalens størrelse efter et givet antal terminer ved en negativ rente",
      "Kan bestemme det første hele antal terminer, hvor kapitalen er kommet under en given grænse",
    ],
  compatibleFamilyIds: [
      "interest-rate.negative-rate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_09);

export default context_hf_mat_c_08_09;
