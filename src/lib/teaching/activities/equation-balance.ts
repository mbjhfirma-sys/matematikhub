import type { TeachingActivityDefinition } from "../types";

/**
 * HF-MAT-C-05-03 ("Ligningers balanceprincip") — the manuscript's own
 * worked example almost verbatim: a balance scale with "3 boxes (x) plus
 * 2 weights = 14 weights," solved by subtracting 2 from both sides, then
 * dividing both sides by 3. The manuscript's own SECOND half — "what
 * happens if we forget to subtract from the right side too" — is the
 * activity's real teaching moment: it's not solving the equation that
 * matters here (that's `linear-equation.two-step.v1`'s job), it's SEEING
 * why the same operation on both sides is what preserves the solution.
 */

export type EquationBalanceState = { step: 0 | 1 | 2; brokenBalanceShown: boolean };
export type EquationBalanceModel = {
  leftSide: string;
  rightSide: string;
  isSolved: boolean;
  solutionX: number;
  broken?: { originalLeft: string; wrongLeft: string; wrongRight: string; wrongX: number; checkLeft: number; checkRight: number };
};

const A = 3;
const B = 2;
const C = 14;
const SOLUTION_X = (C - B) / A;

// The manuscript's own SECOND, separate example for the "what if we
// forget the other side" demonstration — deliberately different numbers
// from the main solve above (2x+6=14, not 3x+2=14), exactly matching the
// manuscript's own two distinct worked examples, and chosen so BOTH the
// true solution and the broken one stay clean integers (x=4 and x'=7)
// rather than reusing the main equation and landing on a messy fraction.
const BROKEN_DEMO_A = 2;
const BROKEN_DEMO_B = 6;
const BROKEN_DEMO_C = 14;

export const equationBalanceActivity: TeachingActivityDefinition<EquationBalanceState, EquationBalanceModel> = {
  activityId: "equation-balance.preserve-equality.v1",
  version: "equation-balance-v1",
  learningObjectiveDa:
    "Forstå at man skal udføre den samme gyldige regneoperation på begge sider af en ligning for at bevare løsningen, og hvorfor det går galt, hvis man kun gør det på én side.",
  compatibleLessonCodes: ["HF-MAT-C-05-03"],

  computeModel(state): EquationBalanceModel {
    const base: EquationBalanceModel = (() => {
      if (state.step === 0) return { leftSide: `${A}x + ${B}`, rightSide: `${C}`, isSolved: false, solutionX: SOLUTION_X };
      if (state.step === 1) return { leftSide: `${A}x`, rightSide: `${C - B}`, isSolved: false, solutionX: SOLUTION_X };
      return { leftSide: "x", rightSide: `${SOLUTION_X}`, isSolved: true, solutionX: SOLUTION_X };
    })();
    if (!state.brokenBalanceShown) return base;
    // The manuscript's own SEPARATE cautionary example (2x+6=14, not the
    // main 3x+2=14 above): subtract B from the LEFT only, leaving the
    // right side untouched, then check the resulting (wrong) x against
    // the ORIGINAL equation — it doesn't check out.
    const wrongLeftCoefficientForm = `${BROKEN_DEMO_A}x`;
    const wrongX = BROKEN_DEMO_C / BROKEN_DEMO_A;
    const checkLeft = BROKEN_DEMO_A * wrongX + BROKEN_DEMO_B;
    return {
      ...base,
      broken: {
        originalLeft: `${BROKEN_DEMO_A}x + ${BROKEN_DEMO_B}`,
        wrongLeft: wrongLeftCoefficientForm,
        wrongRight: `${BROKEN_DEMO_C}`,
        wrongX,
        checkLeft,
        checkRight: BROKEN_DEMO_C,
      },
    };
  },

  initialState: { step: 0, brokenBalanceShown: false },

  allowedInteractionsDa: [
    "Udføre næste trin: trække 2 fra begge sider, derefter dividere begge sider med 3",
    "Vise/skjule demonstrationen af, hvad der sker, hvis man glemmer den anden side",
  ],

  explainDa(state, model) {
    if (model.broken) {
      return (
        `Prøv en anden ligning: ${BROKEN_DEMO_A}x + ${BROKEN_DEMO_B} = ${BROKEN_DEMO_C}. Hvis vi kun trækker ${BROKEN_DEMO_B} fra den VENSTRE side og lader højresiden stå ved ${model.broken.wrongRight}, får vi ${model.broken.wrongLeft} = ${model.broken.wrongRight}, altså x = ${model.broken.wrongX}. ` +
        `Men sæt x = ${model.broken.wrongX} ind i den oprindelige ligning: ${BROKEN_DEMO_A}·${model.broken.wrongX} + ${BROKEN_DEMO_B} = ${model.broken.checkLeft}, ikke ${model.broken.checkRight}. ` +
        `Vi har ændret løsningen, fordi vi ikke bevarede balancen. Det er grunden til, at balanceprincippet ikke bare er en huskeregel.`
      );
    }
    if (state.step === 0) {
      return `Ligningen ${model.leftSide} = ${model.rightSide} er i balance, ligesom en vægt med ${A} ens æsker (x) og ${B} lodder på den ene side, og ${model.rightSide} lodder på den anden.`;
    }
    if (state.step === 1) {
      return `Vi trak ${B} fra BÅDE venstre og højre side: ${A}x + ${B} − ${B} = ${C} − ${B}, hvilket giver ${model.leftSide} = ${model.rightSide}. Balancen er bevaret, fordi vi gjorde det samme på begge sider.`;
    }
    return `Vi delte begge sider i ${A} lige store grupper: ${model.leftSide} = ${model.rightSide}. Hver æske vejer altså ${model.solutionX}.`;
  },

  discoveryQuestionsDa(state) {
    if (state.step < 2) return ["Hvad tror du sker, hvis vi i stedet dividerede FØR vi trak fra?"];
    return ["Prøv demonstrationen af at glemme den anden side — hvorfor går det galt?"];
  },

  educationalCompletionConditionDa: "Har gennemført begge trin til isoleret x OG set demonstrationen af brudt balance.",
  animationBehaviorDa:
    "Ingen bevægelsesanimation i denne version — ligningens venstre/højre side opdateres øjeblikkeligt ved hvert trin; en fremtidig udgave kunne visuelt fjerne/dele lodder på en tegnet vægt i stedet for kun tekst.",
  accessibilityNotesDa:
    "Trin-knapper og demonstrations-knappen er almindelige, Tab/Enter-tilgængelige knapper med beskrivende tekst. Ligningens tilstand vises altid som almindelig tekst (venstre side, højre side), ikke kun gennem en grafisk vægt.",
};
