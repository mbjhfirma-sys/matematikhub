import type { TeachingActivityDefinition } from "../types";

/**
 * HF-MAT-C-05-12 ("Ligningsløsning med CAS") is deliberately NOT given a
 * conventional graded assessment family — its own learning objective is a
 * WORKFLOW (how to enter an equation into a CAS tool, read every solution
 * it returns, verify each one by substitution, and judge which solutions
 * are physically meaningful in context), not a single numeric answer a
 * `DecimalField` could grade. This mirrors the master prompt's own
 * explicit instruction (directive C §6): "provide an appropriate
 * interactive instructional or practical tool-based learning activity
 * even if a conventional numerical assessment is not pedagogically
 * appropriate." The three fixed equations below are the manuscript's own
 * two worked examples (3x+7=22; x²=16) plus one additional framing of the
 * SAME x²=16 equation inside a concrete context (a square's side length),
 * which is exactly the manuscript's own point about judging physical
 * meaning — not a fabricated addition.
 */

export type CasEquation = {
  labelDa: string;
  unknown: string;
  lhs: (x: number) => number;
  rhs: (x: number) => number;
  solutions: readonly number[];
  contextDa?: string;
  meaningfulSolutions?: readonly number[];
};

export const CAS_EQUATIONS: readonly CasEquation[] = [
  { labelDa: "3x + 7 = 22", unknown: "x", lhs: (x) => 3 * x + 7, rhs: () => 22, solutions: [5] },
  { labelDa: "x² = 16", unknown: "x", lhs: (x) => x * x, rhs: () => 16, solutions: [-4, 4] },
  {
    labelDa: "x² = 16, hvor x er sidelængden af et kvadrat (cm)",
    unknown: "x",
    lhs: (x) => x * x,
    rhs: () => 16,
    solutions: [-4, 4],
    contextDa: "x er en sidelængde, og en sidelængde kan ikke være negativ.",
    meaningfulSolutions: [4],
  },
];

export type CasWorkflowState = { equationIndex: number };
export type CasWorkflowModel = {
  equation: CasEquation;
  verifications: { value: number; checksOut: boolean; isMeaningful: boolean }[];
};

export const casWorkflowActivity: TeachingActivityDefinition<CasWorkflowState, CasWorkflowModel> = {
  activityId: "cas-workflow.solve-and-verify.v1",
  version: "cas-workflow-v1",
  learningObjectiveDa:
    "Kunne anvende et digitalt matematikværktøj (CAS) til at løse en ligning, forstå hvordan ligningen og den ubekendte angives, læse ALLE returnerede løsninger, kontrollere dem ved indsættelse, og vurdere hvilke løsninger der giver mening i en konkret sammenhæng.",
  compatibleLessonCodes: ["HF-MAT-C-05-12"],

  computeModel(state): CasWorkflowModel {
    const equation = CAS_EQUATIONS[state.equationIndex];
    const meaningful = equation.meaningfulSolutions ?? equation.solutions;
    const verifications = equation.solutions.map((value) => ({
      value,
      checksOut: Math.abs(equation.lhs(value) - equation.rhs(value)) < 1e-9,
      isMeaningful: meaningful.includes(value),
    }));
    return { equation, verifications };
  },

  initialState: { equationIndex: 0 },

  allowedInteractionsDa: ["Vælge mellem tre ligninger, som et CAS-værktøj skal løse", "Se alle løsninger CAS returnerer, og deres kontrol ved indsættelse i den oprindelige ligning"],

  explainDa(state, model) {
    const command = `Solve(${model.equation.labelDa}, ${model.equation.unknown})`;
    const solutionList = model.equation.solutions.join(" eller ");
    const verificationText = model.verifications
      .map((v) => `${model.equation.unknown} = ${v.value}: ${v.checksOut ? "går op" : "går IKKE op"}`)
      .join("; ");
    let contextNote = "";
    if (model.equation.contextDa) {
      const meaningfulValues = model.verifications.filter((v) => v.isMeaningful).map((v) => v.value);
      contextNote = ` ${model.equation.contextDa} Den matematiske ligning har ${model.equation.solutions.length} løsninger, men den relevante løsning her er ${meaningfulValues.join(" og ")}.`;
    }
    return (
      `CAS-kommandoen ${command} finder den/de værdier af ${model.equation.unknown}, der gør ligningen sand: ${solutionList}. ` +
      `Vi kontrollerer hver løsning ved at sætte den ind i den ORIGINALE ligning igen: ${verificationText}.${contextNote} ` +
      `Et skærmbillede af et tal alene fortæller ikke, hvilken ligning der blev løst — i en besvarelse skal du selv skrive ligningen, kommandoen og resultatet.`
    );
  },

  discoveryQuestionsDa(state, model) {
    return [
      "Hvorfor er det vigtigt at læse ALLE løsninger, CAS-værktøjet viser, ikke kun den første?",
      "Hvad kunne gå galt, hvis du bare kopierede et tal fra skærmen uden selv at kontrollere det?",
      model.equation.contextDa ? "Hvorfor giver den negative løsning ikke mening her?" : "Kan du forestille dig en sammenhæng, hvor en af disse løsninger IKKE ville give mening?",
    ];
  },

  educationalCompletionConditionDa: "Har set mindst 2 forskellige ligninger løst med CAS, inklusive mindst én med to løsninger og mindst én med en konkret fysisk sammenhæng.",
  animationBehaviorDa: "Ligningen, CAS-kommandoen og løsningerne vises øjeblikkeligt ved valg af en anden ligning, uden overgangsanimation i denne version.",
  accessibilityNotesDa:
    "Ligningsvalget sker via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Alle løsninger og deres kontrol vises som almindelig tekst, ikke kun gennem visuel placering.",
};
