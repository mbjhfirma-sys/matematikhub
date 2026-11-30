import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-01 ("Hvad er rente?",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå rente som en procentvis ændring af et pengebeløb over en bestemt periode. Eleven skal kende begreberne startkapital, rente, rentetilskrivning, termin og slutkapital.",
  definitions: [
      "Startkapital: det beløb, der indsættes/stilles til rente fra begyndelsen.",
      "Rente: den procentvise ændring af kapitalen pr. termin.",
      "Rentetilskrivning: den begivenhed, hvor renten beregnes og lægges til kapitalen.",
      "Termin: den aftalte tidsperiode mellem to rentetilskrivninger.",
      "Slutkapital: kapitalens størrelse efter en eller flere rentetilskrivninger.",
    ],
  conceptsIntroduced: [
      "Rente som en anvendelse af procentvis ændring på et pengebeløb over tid",
      "Terminen kan være enhver aftalt periode (år, kvartal osv.), ikke nødvendigvis et år",
      "Beregning af slutkapital for ÉN rentetilskrivning, både via direkte procentberegning og via fremskrivningsfaktoren",
    ],
  formulasTaught: [
      "Slutkapital = Startkapital + rente = Startkapital · (1+r) for én termin",
    ],
  notationTaught: [
      "Begreberne startkapital, slutkapital, rente, termin, rentetilskrivning som faste finansielle fagtermer",
    ],
  calculationMethodsTaught: [
      "Beregning af rentetilskrivningen (kronebeløb) ved at anvende den aftalte rentesats på startkapitalen",
      "Beregning af slutkapitalen for én termin via fremskrivningsfaktoren 1+r",
    ],
  workedExamples: [
      "1000 kr @5 %/år -> 50 kr rentetilskrivning -> 1050 kr, verificeret både via direkte procentberegning og via faktoren 1,05",
      "500 kr med kvartalsvis rente på 2 %: 500 -> 510 kr -> 520,20 kr over to kvartaler, med eksplicit påpegning at de to rentebeløb (10 kr og 10,20 kr) er forskellige selv om renten (2 %) er den samme, fordi grundlaget er vokset",
    ],
  prerequisiteConcepts: [
      "Beregning af en procentdel af en størrelse (HF-MAT-C-07-02)",
      "Fremskrivningsfaktoren F = 1+r (HF-MAT-C-07-06)",
      "Anvendelse af S = B·(1+r) (HF-MAT-C-07-07)",
    ],
  excludedConcepts: [
      "Rentes rente over flere terminer (hører til HF-MAT-C-08-02)",
      "Den generelle kapitalfremskrivningsformel K=K_0(1+r)^n (hører til HF-MAT-C-08-03)",
    ],
  expectedAbilities: [
      "Kan definere og anvende begreberne startkapital, rente, rentetilskrivning, termin og slutkapital korrekt",
      "Kan beregne slutkapitalen efter én rentetilskrivning, både direkte og via fremskrivningsfaktoren",
      "Kan forklare hvorfor samme rentesats kan give forskellige kronebeløb ved forskellige terminer, når grundlaget er ændret",
    ],
  compatibleFamilyIds: [
      "interest-basics.compute-interest.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_01);

export default context_hf_mat_c_08_01;
