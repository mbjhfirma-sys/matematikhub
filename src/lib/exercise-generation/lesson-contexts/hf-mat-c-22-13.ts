import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-13 ("Sandsynligheden for både det ene og det andet udfald").
 */
const hfMatC2213Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne multiplicere sandsynlighederne for udfald i forsøg, hvor resultatet af det ene forsøg ikke påvirker det andet. Eleven skal eksempelvis kunne beregne sandsynligheden for at slå to seksere med to terninger.",
  definitions: ["to forsøg er uafhængige, hvis resultatet af det ene ikke ændrer sandsynligheden for resultatet af det andet"],
  conceptsIntroduced: [
    "for uafhængige forsøg: P(begge udfald indtræffer) = P(første udfald) · P(andet udfald)",
    "en 6×6-tabel over to terningers udfald illustrerer dette: alle 36 ordnede par er lige sandsynlige under antagelsen om uafhængighed",
    "træk UDEN tilbagelægning (fx to kugler fra en pose) er IKKE uafhængigt — sandsynligheden i andet træk ændrer sig afhængigt af første træks resultat",
  ],
  formulasTaught: ["P(A og B) = P(A) · P(B), når A og B er uafhængige"],
  notationTaught: [],
  calculationMethodsTaught: ["gange tæller med tæller og nævner med nævner, når man ganger to brøker (sandsynligheder) sammen"],
  workedExamples: [
    "to terninger, begge seks: 1/6 · 1/6 = 1/36 ≈ 2,78%",
    "rød terning lige tal, blå terning større end fire: 1/2 · 1/3 = 1/6",
    "to uafhængige møntkast, begge krone: 1/2 · 1/2 = 1/4",
    "træk uden tilbagelægning (2 røde, 3 blå i en pose): efter en rød er trukket, er der 1 rød tilbage blandt 4 — IKKE uafhængigt",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-12 (den modsatte hændelse, som bruger multiplikation som værktøj)"],
  excludedConcepts: ["gentagne forsøg med flere end to trin, og rækkefølgeproblemer — det er HF-MAT-C-22-14"],
  expectedAbilities: ["genkende uafhængighed, og gange sandsynligheder korrekt for to uafhængige udfald"],
  compatibleFamilyIds: ["probability.independent-multiplication.v1"],
};

lessonContextSchema.parse(hfMatC2213Context);

export default hfMatC2213Context;
