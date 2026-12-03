import type { TeachingActivityDefinition } from "../types";
import { formatNumberDa } from "@/lib/math/format-da";

/** Rounds to the nearest øre — `1 + percentSigned/100` is not always
 * exactly representable in binary floating point (e.g. percentSigned=15
 * produced "1.1499999999999999" before this), confirmed reachable across
 * this activity's own full parameter range, not a theoretical risk. */
function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Serves HF-MAT-C-07-06 (fremskrivningsfaktoren F = 1+r) and HF-MAT-C-07-07
 * (den anvendte slutværdi S = B·F) together — manipulating r lets a
 * student SEE, not just compute, that F > 1 grows the bar, F = 1 leaves
 * it unchanged, and F < 1 shrinks it, with the exact factor and new value
 * always shown alongside (never color-only, per the activity's own
 * accessibility commitment below).
 */

export type GrowthFactorState = { percentSigned: number; presetIndex: number };
export type GrowthFactorModel = { percentSigned: number; factor: number; baseAmount: number; newAmount: number };

export const GROWTH_PRESETS: readonly number[] = [100, 200, 500];
export const PERCENT_STEP = 5;
export const MIN_PERCENT_SIGNED = -50;
export const MAX_PERCENT_SIGNED = 100;

export const growthFactorExploreActivity: TeachingActivityDefinition<GrowthFactorState, GrowthFactorModel> = {
  activityId: "growth-factor.explore.v1",
  version: "growth-factor-explore-v1",
  learningObjectiveDa: "Forstå hvordan fremskrivningsfaktoren F = 1+r beskriver en procentvis ændring, og hvordan den bruges til at finde en slutværdi S = B·F.",
  compatibleLessonCodes: ["HF-MAT-C-07-06", "HF-MAT-C-07-07"],

  computeModel(state): GrowthFactorModel {
    const baseAmount = GROWTH_PRESETS[state.presetIndex];
    const factor = roundToOere(1 + state.percentSigned / 100);
    return { percentSigned: state.percentSigned, factor, baseAmount, newAmount: roundToOere(baseAmount * factor) };
  },

  initialState: { percentSigned: 20, presetIndex: 0 },

  allowedInteractionsDa: [
    `Ændre den procentvise ændring r (${MIN_PERCENT_SIGNED} til +${MAX_PERCENT_SIGNED} %, i spring af ${PERCENT_STEP})`,
    `Vælge en anden begyndelsesværdi (${GROWTH_PRESETS.join(", ")} kr.)`,
  ],

  explainDa(state, model) {
    const trend = model.factor > 1 ? "Da F er større end 1, er bjælken blevet højere — en vækst." : model.factor < 1 ? "Da F er mindre end 1, er bjælken blevet lavere — et fald." : "Da F er lig 1, er bjælken uændret.";
    const rText = state.percentSigned >= 0 ? `+${state.percentSigned}` : `${state.percentSigned}`;
    return `Fremskrivningsfaktoren er F = 1 + r = 1 + ${rText}/100 = ${formatNumberDa(model.factor)}. Den nye værdi er S = B · F = ${model.baseAmount} · ${formatNumberDa(model.factor)} = ${formatNumberDa(model.newAmount)} kr. ${trend}`;
  },

  discoveryQuestionsDa() {
    return [
      "Hvilken værdi af r giver en fremskrivningsfaktor på nøjagtig 1?",
      "Prøv r = -50 % — hvad sker der med bjælken?",
      "Hvor stor skal r være, for at værdien bliver dobbelt så stor (F = 2)?",
    ];
  },

  educationalCompletionConditionDa: "Har prøvet mindst én positiv og én negativ værdi af r, og mindst 2 forskellige begyndelsesværdier.",
  animationBehaviorDa: "Bjælkernes højde opdateres øjeblikkeligt ved hver ændring af r eller begyndelsesværdi, uden overgangsanimation i denne version.",
  accessibilityNotesDa:
    "r og begyndelsesværdi vælges via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Fremskrivningsfaktoren og den nye værdi vises altid som tal, og vækst/fald angives også i tekst — ikke kun med farve.",
};
