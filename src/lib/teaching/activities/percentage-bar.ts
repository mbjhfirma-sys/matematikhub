import type { TeachingActivityDefinition } from "../types";
import { formatNumberDa } from "@/lib/math/format-da";

/** Rounds to whole øre — `(percent/100) * baseAmount` is IEEE754
 * arithmetic and leaks digits like 55.00000000000001 for reachable
 * inputs (e.g. percent=55, baseAmount=100/200), confirmed numerically. */
function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Serves BOTH HF-MAT-C-07-01 ("Hvad betyder procent?" — the 100-felts
 * gitter IS the lesson's own canonical visual for "procent betyder
 * hundrededele") and HF-MAT-C-07-02 ("Beregning af en procentdel" — the
 * applied skill of finding p % of a concrete størrelse). The grid never
 * changes shape (always 100 equal fields, 1 field = 1 %) — only which
 * fields are shaded and which helhed (kr.-beløb) the grid currently
 * represents change, which is exactly what lets a student see the SAME
 * procentbegreb underlying both the abstract definition and the applied
 * calculation, without this activity creating any assessment evidence.
 */

export type PercentageBarState = { percent: number; presetIndex: number };
export type PercentageBarModel = { percent: number; baseAmount: number; amount: number };

export const BASE_AMOUNT_PRESETS: readonly number[] = [100, 200, 500, 1000];
export const PERCENT_STEP = 5;
export const MIN_PERCENT = 0;
export const MAX_PERCENT = 100;

export const percentageBarActivity: TeachingActivityDefinition<PercentageBarState, PercentageBarModel> = {
  activityId: "percentage-bar.part-whole.v1",
  version: "percentage-bar-v1",
  learningObjectiveDa:
    "Forstå at procent betyder hundrededele, og se hvordan man finder en procentdel af en konkret størrelse ved at omregne procenten til decimaltal og multiplicere.",
  compatibleLessonCodes: ["HF-MAT-C-07-01", "HF-MAT-C-07-02"],

  computeModel(state): PercentageBarModel {
    const baseAmount = BASE_AMOUNT_PRESETS[state.presetIndex];
    return { percent: state.percent, baseAmount, amount: roundToOere((state.percent / 100) * baseAmount) };
  },

  initialState: { percent: 25, presetIndex: 0 },

  allowedInteractionsDa: [`Ændre procentdelen (${MIN_PERCENT}–${MAX_PERCENT} %, i spring af ${PERCENT_STEP})`, `Vælge en anden helhed (${BASE_AMOUNT_PRESETS.join(", ")} kr.)`],

  explainDa(state, model) {
    return (
      `Gitteret har 100 lige store felter — hvert felt svarer til 1 %. Du har markeret ${model.percent} felter, altså ${model.percent} %. ` +
      `Når helheden er ${model.baseAmount} kr., svarer ${model.percent} % til (${model.percent}/100) · ${model.baseAmount} = ${formatNumberDa(model.amount)} kr.`
    );
  },

  discoveryQuestionsDa(state, model) {
    return [
      "Hvad sker der med antallet af markerede felter, hvis du fordobler helheden, men IKKE ændrer procenten?",
      model.percent !== 100 ? "Prøv 100 % — hvor mange felter er markeret, og hvad er beløbet?" : "Prøv 0 % — hvor mange felter er markeret nu?",
      "Prøv at finde den procent, der giver nøjagtig halvdelen af helheden.",
    ];
  },

  educationalCompletionConditionDa: "Har prøvet mindst 3 forskellige procentværdier og mindst 2 forskellige helheder.",
  animationBehaviorDa: "Gitterets markerede felter opdateres øjeblikkeligt ved hver ændring af procent eller helhed, uden overgangsanimation i denne version.",
  accessibilityNotesDa:
    "Procent og helhed vælges via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Antal markerede felter og beløbet vises altid som almindelig tekst, ikke kun gennem gitterets farvelægning.",
};
