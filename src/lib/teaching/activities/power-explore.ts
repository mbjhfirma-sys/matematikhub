import { formatExpandedForm, type PowerMeaningParams } from "@/lib/exercise-generation/families/power-meaning";
import type { TeachingActivityDefinition } from "../types";

/**
 * The first entry in the teaching-activity registry — extracted out of
 * `PowerExplorer.tsx` so the mathematical model/explanation/discovery
 * questions are plain, directly unit-testable functions, with no React
 * involved, exactly mirroring how an `ExerciseFamilyDefinition` keeps its
 * own math separate from its widget.
 */

export type PowerExploreState = { base: number; exponent: number };
export type PowerExploreModel = {
  expansion: string;
  value: number;
  /** `runningProducts[k]` is `base^k` for `k` from 0 to `exponent` —
   * the step-by-step playback reveals one more of these at a time, so
   * the student sees the running product grow by one factor per step
   * rather than only the final value. */
  runningProducts: number[];
};

export const MIN_BASE = 2;
export const MAX_BASE = 9;
export const MIN_EXPONENT = 1;
export const MAX_EXPONENT = 5;

export const powerExploreActivity: TeachingActivityDefinition<PowerExploreState, PowerExploreModel> = {
  activityId: "power-explore.repeated-multiplication.v1",
  version: "power-explore-v1",
  learningObjectiveDa: "Forstå at en potens er gentagen multiplikation af grundtallet med sig selv, og hvor hurtigt resultatet vokser med eksponenten.",
  compatibleLessonCodes: ["HF-MAT-C-03-01"],

  computeModel(state): PowerExploreModel {
    const params: PowerMeaningParams = { magnitude: state.base, exponent: state.exponent, sign: "positive" };
    const runningProducts = Array.from({ length: state.exponent + 1 }, (_, k) => Math.pow(state.base, k));
    return { expansion: formatExpandedForm(params), value: Math.pow(state.base, state.exponent), runningProducts };
  },

  initialState: { base: 3, exponent: 3 },

  allowedInteractionsDa: ["Ændre grundtallet (2–9) med stigning/sænkning", "Ændre eksponenten (1–5) med stigning/sænkning"],

  explainDa(state, model) {
    const gangeText =
      state.exponent === 1 ? "slet ikke ganget med sig selv — det er bare tallet selv" : `ganget med sig selv ${state.exponent} gange`;
    return (
      `Grundtallet ${state.base} fortæller dig, hvilket tal der bliver ganget med sig selv. Eksponenten ${state.exponent} fortæller dig, hvor mange gange. ` +
      `Her bliver ${state.base} ${gangeText}, og resultatet er ${model.value}. ` +
      `Prøv at ændre eksponenten med 1 og se, hvor meget hurtigere tallet vokser — det er grunden til, at potenser er så nyttige til at beskrive hurtig vækst.`
    );
  },

  discoveryQuestionsDa(state) {
    return [
      "Hvad sker der med resultatet, hvis eksponenten er 1?",
      `Hvis du fordobler eksponenten (fra ${state.exponent} til ${state.exponent * 2 <= MAX_EXPONENT ? state.exponent * 2 : "et større tal"}), bliver resultatet også fordoblet — eller noget andet?`,
      "Hvilket grundtal giver det størst resultat ved samme eksponent?",
    ];
  },

  educationalCompletionConditionDa: "Har ændret både grundtallet og eksponenten mindst én gang hver.",
  animationBehaviorDa:
    "Den gentagne multiplikation kan afspilles trin for trin: hvert tryk på 'frem' ganger det løbende resultat med grundtallet én gang mere, så eleven ser produktet vokse ét faktor i taget i stedet for kun at se facit. Understøtter Afspil/Pause, Nulstil, et-trin-tilbage/-frem (knapper eller piletaster), tre faste hastigheder, og respekterer 'foretræk reduceret bevægelse' (automatisk afspilning skjules helt, manuelle trin-knapper virker stadig). Ændring af grundtal eller eksponent nulstiller øjeblikkeligt til det fulde resultat.",
  accessibilityNotesDa:
    "Alle kontroller er almindelige, Tab/Enter-tilgængelige knapper med beskrivende aria-label (\"Formindsk grundtal\" osv.), ikke en farve- eller musebaseret slider. Værdier og udtryk vises som almindelig tekst, aldrig kun gennem farve eller ikon.",
};
