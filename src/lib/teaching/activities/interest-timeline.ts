import type { TeachingActivityDefinition } from "../types";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * Serves HF-MAT-C-08-02 ("Rentes rente" — renter beregnes af den aktuelle
 * kapital, ikke kun startkapitalen) and HF-MAT-C-08-03 (the closed-form
 * K=K₀(1+r)ⁿ) together, by making the "rentes rente effekt" itself
 * directly VISIBLE: every year's capital is shown next to what the SAME
 * starting capital and rate would give under simple (non-compounding)
 * growth, so the growing gap between the two bars IS the lesson's own
 * point — rather than a number a student has to compute to notice it.
 */

export type InterestTimelineState = { startPresetIndex: number; percent: number; years: number };
export type InterestTimelineModel = {
  startCapital: number;
  percent: number;
  years: number;
  compoundSeries: number[];
  simpleSeries: number[];
};

export const START_CAPITAL_PRESETS: readonly number[] = [500, 1000, 2000];
export const MIN_PERCENT = 1;
export const MAX_PERCENT = 20;
export const MIN_YEARS = 1;
export const MAX_YEARS = 10;

function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

export const interestTimelineActivity: TeachingActivityDefinition<InterestTimelineState, InterestTimelineModel> = {
  activityId: "interest-timeline.compound-growth.v1",
  version: "interest-timeline-v1",
  learningObjectiveDa:
    "Se hvordan rentes rente gør at kapitalen vokser hurtigere end en simpel (ikke-sammensat) rente ville give, og forbind det med kapitalfremskrivningsformlen K = K₀(1+r)ⁿ.",
  compatibleLessonCodes: ["HF-MAT-C-08-02", "HF-MAT-C-08-03"],

  computeModel(state): InterestTimelineModel {
    const startCapital = START_CAPITAL_PRESETS[state.startPresetIndex];
    const compoundSeries: number[] = [];
    const simpleSeries: number[] = [];
    for (let year = 0; year <= state.years; year++) {
      compoundSeries.push(roundToOere(startCapital * Math.pow(1 + state.percent / 100, year)));
      simpleSeries.push(roundToOere(startCapital * (1 + (state.percent / 100) * year)));
    }
    return { startCapital, percent: state.percent, years: state.years, compoundSeries, simpleSeries };
  },

  initialState: { startPresetIndex: 1, percent: 8, years: 6 },

  allowedInteractionsDa: [
    `Vælge en anden startkapital (${START_CAPITAL_PRESETS.join(", ")} kr.)`,
    `Ændre renten (${MIN_PERCENT}–${MAX_PERCENT} % pr. år)`,
    `Ændre antallet af år (${MIN_YEARS}–${MAX_YEARS})`,
  ],

  explainDa(state, model) {
    const compoundFinal = model.compoundSeries[model.years];
    const simpleFinal = model.simpleSeries[model.years];
    const difference = roundToOere(compoundFinal - simpleFinal);
    // Danish notation uses a comma, never a raw JS dot — compoundFinal/
    // simpleFinal/difference can be non-integer øre amounts (e.g. 902,5),
    // confirmed reachable, not just a theoretical risk.
    return (
      `Efter ${model.years} år er den sammensatte kapital (med rentes rente) ${formatNumberDa(compoundFinal)} kr., mod kun ${formatNumberDa(simpleFinal)} kr. hvis renten i stedet blev betalt ud hvert år uden at blive lagt til kapitalen (en simpel, lineær udvikling). ` +
      `Forskellen, ${formatNumberDa(difference)} kr., er selve rentes-rente-effekten — den opstår fordi hvert års rente i den sammensatte model beregnes af en kapital, der allerede indeholder tidligere års renter.`
    );
  },

  discoveryQuestionsDa() {
    return [
      "Hvad sker der med forskellen mellem de to søjler, når du forøger antallet af år?",
      "Prøv en rente på 1 % — bliver de to udviklinger næsten ens, og hvorfor?",
      "Hvilken kombination af startkapital, rente og år giver den største rentes-rente-effekt, du kan finde?",
    ];
  },

  educationalCompletionConditionDa: "Har prøvet mindst 2 forskellige rentesatser og set udviklingen over mindst 5 år.",
  animationBehaviorDa:
    "Søjlerne for hvert år kan nu afspilles som en reel animation, ét år i taget, mod en fast y-akse-skala (så søjler aldrig skifter skala midt i afspilningen — kun nye søjler kommer til). Understøtter Afspil/Pause, Nulstil, et-år-tilbage/-frem (knapper eller piletaster), og tre faste hastigheder (langsom/normal/hurtig). Respekterer brugerens 'foretræk reduceret bevægelse'-indstilling: automatisk afspilning og hastighedsvalg skjules helt for disse brugere, der i stedet bruger de samme et-år-frem/-tilbage-knapper manuelt. Ved enhver ændring af startkapital, rente eller antal år nulstilles visningen øjeblikkeligt til det fulde resultat (uændret fra den oprindelige, ikke-animerede opførsel), så en igangværende afspilning aldrig efterlader forældede søjler.",
  accessibilityNotesDa:
    "Startkapital, rente og antal år vælges via almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label. Den sammensatte og den lineære slutkapital vises altid som tal ved siden af søjlerne, ikke kun gennem søjlehøjden. Afspilningskontrollerne er et fokuserbart tastatur-styret område (piletaster for et år frem/tilbage, mellemrum for afspil/pause), alle knapper har beskrivende aria-label, og hastighedsvalget bruger aria-pressed i stedet for kun farve til at vise det aktive valg.",
};
