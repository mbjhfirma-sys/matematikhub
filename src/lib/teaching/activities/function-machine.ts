import type { TeachingActivityDefinition } from "../types";

/**
 * Serves HF-MAT-C-09-01 ("Hvad er en funktion?") and HF-MAT-C-09-02
 * ("Uafhængig og afhængig variabel") together — both lessons' own point
 * is conceptual (what a function IS; which variable is independent vs.
 * dependent), not a single closed-form numeric skill, so neither has its
 * own assessment family. The "maskine" (machine) metaphor is the
 * manuscript's own framing: an input goes in, a fixed rule is applied,
 * and exactly one output comes out — the same input always gives the
 * same output, directly exploring §09-01's own definition, while
 * labeling which variable is independent (the one chosen first) vs.
 * dependent (the one the rule produces) directly serves §09-02.
 */
export type FunctionMachineState = { a: number; b: number; inputX: number };
export type FunctionMachineModel = { a: number; b: number; inputX: number; outputY: number };

export const functionMachineExploreActivity: TeachingActivityDefinition<FunctionMachineState, FunctionMachineModel> = {
  activityId: "function-machine.explore.v1",
  version: "function-machine-v1",
  learningObjectiveDa:
    "Eleven skal forstå en funktion som en maskine, der omsætter et input til præcis ét output efter en fast regel, og kunne identificere input som den uafhængige variabel og output som den afhængige variabel.",
  compatibleLessonCodes: ["HF-MAT-C-09-01", "HF-MAT-C-09-02"],

  computeModel(state): FunctionMachineModel {
    return { ...state, outputY: state.a * state.inputX + state.b };
  },

  initialState: { a: 2, b: 3, inputX: 4 },

  allowedInteractionsDa: [
    "Ændre maskinens regel (tallene a og b i f(x) = a·x+b)",
    "Vælge forskellige input-værdier at sende gennem maskinen",
  ],

  explainDa(state, model) {
    return (
      `Maskinen f har reglen 'gang med ${state.a}, læg ${state.b} til'. Du sender ${state.inputX} ind (input, den UAFHÆNGIGE variabel — den du vælger først). ` +
      `Maskinen ganger ${state.inputX} med ${state.a}, hvilket giver ${state.a * state.inputX}, og lægger så ${state.b} til. Du får ${model.outputY} ud (output, den AFHÆNGIGE variabel — den bestemmes af reglen). ` +
      `Sender du ${state.inputX} ind igen, får du stadig ${model.outputY} ud — reglen ændrer sig ikke fra gang til gang.`
    );
  },

  discoveryQuestionsDa(state, model) {
    return [
      `Hvad sker der med outputtet, hvis du sender ${state.inputX + 1} ind i stedet for ${state.inputX}?`,
      "Kan du finde et input, der giver output 0?",
      `Får du altid ${model.outputY} ud, når du sender ${state.inputX} ind flere gange? Hvorfor er det vigtigt for, at det er en funktion?`,
    ];
  },

  educationalCompletionConditionDa: "Har prøvet mindst 3 forskellige input gennem den samme maskine og set, at samme input altid giver samme output.",
  animationBehaviorDa: "Udregningen (input -> mellemresultat -> output) genberegnes og vises øjeblikkeligt ved hver ændring, uden overgangsanimation i denne version.",
  accessibilityNotesDa:
    "a, b og input vælges via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Hvilket tal er input og hvilket er output, står altid som tekst, ikke kun som position i et diagram.",
};
