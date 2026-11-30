import type { TeachingActivityDefinition } from "../types";

/**
 * HF-MAT-C-02-02 ("Forkortelse og forlængelse af brøker") teaches BOTH
 * directions — this activity covers only "forlænge" (extend: multiply
 * numerator and denominator by the same factor to get an equivalent
 * fraction with more pieces), matching the manuscript's own worked
 * example almost exactly: "en halv... ganger jeg både tæller og nævner
 * med 3... en halv er lig med tre sjettedele." The existing
 * `fraction-simplify.reduce.v1` assessment family already covers the
 * OPPOSITE direction (forkorte); this activity deliberately does not
 * duplicate that — it exists specifically to let a student SEE why
 * extending preserves value, before (or alongside) practicing reduction.
 */

export type FractionBase = { n: number; d: number };
export type FractionEquivalenceState = { baseIndex: number; multiplier: number };
export type FractionEquivalenceModel = { base: FractionBase; extendedNumerator: number; extendedDenominator: number };

/** A small, fixed set of "nice" base fractions matching the manuscript's
 * own examples (1/2, 2/4) plus a few more at the same denominator scale —
 * kept small and fixed (not randomly generated) so `FractionBarDiagram`
 * stays legible at every multiplier up to the max below. */
export const BASE_FRACTIONS: readonly FractionBase[] = [
  { n: 1, d: 2 },
  { n: 1, d: 3 },
  { n: 2, d: 3 },
  { n: 1, d: 4 },
  { n: 3, d: 4 },
];
export const MIN_MULTIPLIER = 2;
export const MAX_MULTIPLIER = 4;

export const fractionEquivalenceActivity: TeachingActivityDefinition<FractionEquivalenceState, FractionEquivalenceModel> = {
  activityId: "fraction-equivalence.extend.v1",
  version: "fraction-equivalence-v1",
  learningObjectiveDa:
    "Forstå at man kan gange tæller og nævner med det samme tal uden at ændre brøkens værdi — kun hvor mange stykker helheden er delt i.",
  compatibleLessonCodes: ["HF-MAT-C-02-02"],

  computeModel(state): FractionEquivalenceModel {
    const base = BASE_FRACTIONS[state.baseIndex];
    return { base, extendedNumerator: base.n * state.multiplier, extendedDenominator: base.d * state.multiplier };
  },

  initialState: { baseIndex: 0, multiplier: 3 },

  allowedInteractionsDa: ["Vælge en anden grundbrøk", `Ændre forlængelsesfaktoren (${MIN_MULTIPLIER}–${MAX_MULTIPLIER})`],

  explainDa(state, model) {
    const { base, extendedNumerator, extendedDenominator } = model;
    return (
      `Du ganger tæller og nævner med samme tal (${state.multiplier}): ${base.n}/${base.d} = ${extendedNumerator}/${extendedDenominator}. ` +
      `Forholdet mellem tæller og nævner er stadig det samme, så brøkens værdi ændres ikke — kun hvor mange stykker helheden er delt i. ` +
      `Begge brøker farver lige stor en del af den samme figur.`
    );
  },

  discoveryQuestionsDa(state, model) {
    return [
      `Farver ${model.extendedNumerator}/${model.extendedDenominator} virkelig lige så meget som ${model.base.n}/${model.base.d}?`,
      "Hvad sker der, hvis du i stedet kun ganger tælleren og ikke nævneren?",
      state.multiplier < MAX_MULTIPLIER ? "Prøv en større forlængelsesfaktor — bliver figuren nemmere eller sværere at aflæse?" : "Prøv en mindre forlængelsesfaktor.",
    ];
  },

  educationalCompletionConditionDa: "Har set mindst 2 forskellige grundbrøker forlænget med mindst 2 forskellige faktorer.",
  animationBehaviorDa: "Ingen bevægelsesanimation i denne version — begge brøkfigurer (grundbrøk og forlænget brøk) genoptegnes øjeblikkeligt side om side ved hver ændring.",
  accessibilityNotesDa:
    "Valg af grundbrøk og forlængelsesfaktor sker via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Begge brøker er også vist som almindelig tekst (tæller/nævner), ikke kun gennem figurernes farvelægning.",
};
