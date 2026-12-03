import type { TeachingActivityDefinition } from "../types";
import { intersectLines, type LineIntersection } from "@/components/math-board/graph-math";

/** Danish decimal comma for a fixed-2-decimal display — `.toFixed(2)`
 * always returns a raw JS dot, matching the same `.toFixed(n).replace(".",
 * ",")` convention already used elsewhere in this codebase (e.g.
 * interest-formula.ts's displayed factors). */
function formatFixed2Da(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

/**
 * Serves HF-MAT-C-05-11 ("Grafisk ligningsløsning") — specifically the
 * part of its own `expectedAbilities` the assessment family
 * (`linear-equation.graphical-solve.v1`) deliberately does NOT cover: the
 * three-way case distinction (unique/parallel/identical lines). Line 1
 * (f) is fixed; the student drags line 2's (g) own slope and intercept
 * sliders and watches which of the three cases results — directly
 * exploring the manuscript's own concepts list rather than being told it.
 */
export type GraphEquationExploreState = { a1: number; b1: number; a2: number; b2: number };
export type GraphEquationExploreModel = { a1: number; b1: number; a2: number; b2: number; intersection: LineIntersection };

export const graphEquationExploreActivity: TeachingActivityDefinition<GraphEquationExploreState, GraphEquationExploreModel> = {
  activityId: "graph-equation-explore.line-intersection.v1",
  version: "graph-equation-explore-v1",
  learningObjectiveDa:
    "Eleven skal forstå, at to rette linjer enten skærer i præcis ét punkt (én løsning), er parallelle uden at skære (ingen løsning), eller er sammenfaldende (uendeligt mange løsninger) — og kunne genkende hver situation på en graf.",
  compatibleLessonCodes: ["HF-MAT-C-05-11"],

  computeModel(state): GraphEquationExploreModel {
    return { ...state, intersection: intersectLines(state.a1, state.b1, state.a2, state.b2) };
  },

  initialState: { a1: 1, b1: 2, a2: -1, b2: 5 },

  allowedInteractionsDa: [
    "Ændre hældningen for linje g (a2)",
    "Ændre konstanten for linje g (b2)",
    "Linje f holdes fast som reference",
  ],

  explainDa(state, model) {
    const fLabel = `f(x) = ${state.a1}x + ${state.b1}`;
    const gLabel = `g(x) = ${state.a2}x + ${state.b2}`;
    if (model.intersection.kind === "unique") {
      return `${fLabel} og ${gLabel} har forskellig hældning, så de skærer i præcis ét punkt: (${formatFixed2Da(model.intersection.x)}, ${formatFixed2Da(model.intersection.y)}). Ligningens løsning er skæringspunktets x-koordinat.`;
    }
    if (model.intersection.kind === "none") {
      return `${fLabel} og ${gLabel} har SAMME hældning (a1 = a2), men forskellig konstant — de to linjer er parallelle og skærer aldrig. Ligningen f(x) = g(x) har derfor ingen løsning.`;
    }
    return `${fLabel} og ${gLabel} har samme hældning OG samme konstant — det er faktisk den samme linje. Ligningen f(x) = g(x) er sand for ethvert x, altså uendeligt mange løsninger.`;
  },

  discoveryQuestionsDa(state) {
    return [
      "Kan du ændre linje g, så den bliver parallel med f uden at være sammenfaldende?",
      "Kan du ændre linje g, så den bliver den SAMME linje som f?",
      `Hvad sker der med skæringspunktet, hvis du kun ændrer b2 og lader a2 være forskellig fra ${state.a1}?`,
    ];
  },

  educationalCompletionConditionDa: "Har set alle tre tilfælde (ét skæringspunkt, parallelle linjer, sammenfaldende linjer) mindst én gang hver.",
  animationBehaviorDa: "Linje g og dens skæringspunkt med f genberegnes og -tegnes øjeblikkeligt ved hver ændring af a2/b2, uden overgangsanimation i denne version.",
  accessibilityNotesDa:
    "a2 og b2 vælges via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Den aktuelle sag (én løsning / ingen løsning / uendeligt mange) står altid som tekst, ikke kun som en visuel forskel på grafen.",
};
