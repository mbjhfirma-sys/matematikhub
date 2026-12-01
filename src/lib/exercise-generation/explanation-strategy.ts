/**
 * Directive F item 1 — a fixed, deterministic rotation, not an AI choice
 * (the model never picks its own strategy — that would need "validating
 * a structured AI response" against this exact set, which is both harder
 * to get right AND less auditable than just having the server decide
 * which one to use next). Pure and DB-free, so it has its own unit tests;
 * kept out of `ai-remediation.ts` (a "use server" file, where every
 * export must be an async server action) rather than exported alongside
 * the AI call itself.
 */
export type ExplanationStrategy =
  | "simple_language"
  | "step_by_step"
  | "visual"
  | "simpler_example"
  | "real_world"
  | "alternative_method"
  | "prerequisite_concept";

// Ordered so the first retry is the gentlest reframing (simpler language)
// before trying genuinely different angles — never the same strategy
// twice while a student keeps asking for more help on the same instance.
const STRATEGY_ROTATION: readonly ExplanationStrategy[] = [
  "simple_language",
  "step_by_step",
  "visual",
  "simpler_example",
  "real_world",
  "alternative_method",
  "prerequisite_concept",
];

export const STRATEGY_INSTRUCTION_DA: Record<ExplanationStrategy, string> = {
  simple_language: "Forklar med meget enkle, hverdagsnære ord, som til en der lige er begyndt at lære det her. Undgå fagudtryk hvor det er muligt.",
  step_by_step: "Giv en kort, nummereret trin-for-trin fremgangsmåde for METODEN (uden at udføre selve beregningen med opgavens egne tal eller nå frem til facit).",
  visual: "Beskriv det visuelt/rumligt — fx som arealer, søjler, en tallinje eller grupper af ting man kan forestille sig — i stedet for kun en formel.",
  simpler_example: "Brug et HELT ANDET, meget simplere talmæssigt eksempel (små, pæne tal) for at vise princippet. Brug ikke opgavens egne tal, og nævn ikke opgavens facit.",
  real_world: "Brug et konkret hverdagseksempel (indkøb, sport, mad, afstand, eller lignende) til at forklare begrebet bag opgaven.",
  alternative_method: "Forklar en alternativ, men gyldig fremgangsmåde end den mest almindelige for denne opgavetype, hvis der findes en relevant.",
  prerequisite_concept: "Forklar den mere grundlæggende matematiske forudsætning, opgaven bygger på, i stedet for selve opgavens egen metode.",
};

/** Shown in the UI so a student can see which strategy is about to be
 * tried (e.g. "prøver en anden forklaring: trin-for-trin"). */
export const STRATEGY_LABEL_DA: Record<ExplanationStrategy, string> = {
  simple_language: "enklere sprog",
  step_by_step: "trin-for-trin",
  visual: "visuelt",
  simpler_example: "et simplere eksempel",
  real_world: "et hverdagseksempel",
  alternative_method: "en alternativ metode",
  prerequisite_concept: "den grundlæggende forudsætning",
};

/** Pure, independently testable: which strategy a given prior-request
 * count should use next — never repeats while the rotation still has an
 * untried strategy left for this instance. */
export function pickExplanationStrategy(priorRequestCount: number): ExplanationStrategy {
  return STRATEGY_ROTATION[priorRequestCount % STRATEGY_ROTATION.length];
}
