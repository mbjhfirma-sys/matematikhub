import type { TeachingActivityDefinition } from "../types";

/**
 * Serves HF-MAT-C-01-02 ("Tallinjen og negative tal") — the teaching-
 * activity counterpart to `number-line.integer-arithmetic.v1`'s own
 * assessment family, built around the SAME two templates (movement,
 * compare) so a student explores exactly the mechanics they'll later be
 * assessed on, never a different mental model. The illustration this
 * activity drives is `NumberLineDiagram` — the identical component the
 * assessment widget renders — not a second, parallel number-line drawing
 * routine; teaching mode always reveals the full movement (there is no
 * assessment evidence here to protect), unlike the assessment widget's
 * own pre-answer view.
 *
 * Initial state deliberately mirrors the lesson manuscript's own first two
 * worked examples ("start ved −2, fem skridt til højre" and "−6 og −2:
 * −2 er størst") — the student's very first view already matches what the
 * manuscript itself demonstrates.
 */

export type NumberLineExploreMode = "movement" | "compare";
export type NumberLineExploreState = { mode: NumberLineExploreMode; start: number; delta: number; compareA: number; compareB: number };
export type NumberLineExploreModel = {
  mode: NumberLineExploreMode;
  start: number;
  delta: number;
  result: number;
  compareA: number;
  compareB: number;
  larger: number;
};

export const MIN_START = -10;
export const MAX_START = 10;
export const MIN_DELTA = -8;
export const MAX_DELTA = 8;
export const MIN_COMPARE = -10;
export const MAX_COMPARE = 10;

export const numberLineExploreActivity: TeachingActivityDefinition<NumberLineExploreState, NumberLineExploreModel> = {
  activityId: "number-line-explore.movement-and-compare.v1",
  version: "number-line-explore-v1",
  learningObjectiveDa:
    "Eleven skal forstå, hvordan positive og negative tal placeres på en tallinje, kunne visualisere addition/subtraktion som bevægelser på tallinjen, og kunne sammenligne tals størrelse efter deres position — ikke efter deres cifre.",
  compatibleLessonCodes: ["HF-MAT-C-01-02"],

  computeModel(state): NumberLineExploreModel {
    return {
      mode: state.mode,
      start: state.start,
      delta: state.delta,
      result: state.start + state.delta,
      compareA: state.compareA,
      compareB: state.compareB,
      larger: Math.max(state.compareA, state.compareB),
    };
  },

  initialState: { mode: "movement", start: -2, delta: 5, compareA: -6, compareB: -2 },

  allowedInteractionsDa: [
    "Vælge mellem 'bevægelse' og 'sammenligning'",
    `Ændre startpunkt (${MIN_START} til ${MAX_START}) og bevægelse (${MIN_DELTA} til ${MAX_DELTA}) i bevægelse-tilstand`,
    `Ændre de to tal, der sammenlignes (${MIN_COMPARE} til ${MAX_COMPARE}), i sammenligning-tilstand`,
  ],

  explainDa(state, model) {
    if (model.mode === "movement") {
      const direction = model.delta > 0 ? "til højre" : "til venstre";
      const sign = model.delta > 0 ? "+" : "−";
      return `Start ved ${model.start} og flyt ${Math.abs(model.delta)} skridt ${direction} på tallinjen (${model.start} ${sign} ${Math.abs(model.delta)}). Du lander på ${model.result}.`;
    }
    return `${model.larger} ligger længst til højre på tallinjen, så ${model.larger} er størst. Cifrenes størrelse afgør ikke det — kun positionen på tallinjen gør.`;
  },

  discoveryQuestionsDa(state, model) {
    if (model.mode === "movement") {
      return [
        "Hvad sker der, hvis du gør bevægelsen negativ i stedet for positiv — flytter du i en anden retning?",
        "Kan du finde et startpunkt og en bevægelse, der lander præcis på 0?",
      ];
    }
    return [
      "Prøv to negative tal, hvor det ene har det største ciffer, men faktisk er det mindste tal — kan du finde et eksempel?",
      "Hvad sker der, hvis begge tal er positive — bliver sammenligningen nemmere eller sværere?",
    ];
  },

  educationalCompletionConditionDa: "Har prøvet begge tilstande (bevægelse og sammenligning) med mindst to forskellige værdisæt hver.",
  animationBehaviorDa:
    "Tallinjen genberegnes og -tegnes øjeblikkeligt ved hver ændring af startpunkt, bevægelse eller de sammenlignede tal, uden overgangsanimation i denne version.",
  accessibilityNotesDa:
    "Tilstand, startpunkt, bevægelse og de sammenlignede tal vælges via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Resultatet og forklaringen vises altid som almindelig tekst, aldrig kun gennem tallinjens tegning.",
};
