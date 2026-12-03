import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { verifyNumericExpressionValue, verifyByRecomputation } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-08 families sharing this file — a single rentetilskrivning
 * (§08-01) and the year-by-year "rentes rente" build-up (§08-02), the two
 * lessons that come BEFORE the closed-form kapitalfremskrivningsformel is
 * introduced in §08-03. §08-02 deliberately computes sequentially, one
 * termin at a time, rounding each termin's new balance to the nearest øre
 * via `applyPercentToOre` — real money rounds at each rentetilskrivning,
 * and this is also what lets the family ask "how much interest was earned
 * in THIS specific year" with an exact, unambiguous kr.-and-øre answer.
 */

/** Applies a percentage change to an øre-integer balance, rounding to the
 * nearest øre (round-half-up) using only integer arithmetic. */
function applyPercentToOre(ore: number, percent: number): number {
  const numerator = ore * (100 + percent);
  return Math.floor((numerator + 50) / 100);
}

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// interest-basics.compute-interest.v1 — HF-MAT-C-08-01
// ---------------------------------------------------------------------------

const TERMIN_NOUNS = ["år", "kvartal", "måned"] as const;
// "år" and "kvartal" are neuter ("ét år", "ét kvartal"); "måned" is
// common gender ("én måned") — a hardcoded "én" in front of any of
// these was grammatically wrong 2 of 3 times.
const TERMIN_NUMERAL: Record<(typeof TERMIN_NOUNS)[number], string> = { år: "ét", kvartal: "ét", måned: "én" };
type InterestTarget = "interest_amount" | "final_capital";

export type InterestBasicsParams = { startCapital: number; percent: number; terminNoun: (typeof TERMIN_NOUNS)[number]; target: InterestTarget };

function buildBasicsCandidate(rng: Rng): InterestBasicsParams {
  const startCapital = randInt(rng, 5, 500) * 10;
  const percent = randInt(rng, 1, 20);
  const terminNoun = pick(rng, TERMIN_NOUNS);
  const target: InterestTarget = rng() < 0.5 ? "interest_amount" : "final_capital";
  return { startCapital, percent, terminNoun, target };
}

function validateBasicsParams(params: InterestBasicsParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.startCapital) || params.startCapital <= 0) issues.push("startCapital must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  if (params.target !== "interest_amount" && params.target !== "final_capital") issues.push("invalid target");
  return issues;
}

export const interestBasicsComputeInterestFamily: ExerciseFamilyDefinition<InterestBasicsParams, DecimalField> = {
  familyId: "interest-basics.compute-interest.v1",
  generatorVersion: "interest-basics-compute-interest-v1",
  supportedLessonCodes: ["HF-MAT-C-08-01"],
  requiredConcepts: ["startkapital-rente-rentetilskrivning-termin-slutkapital"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestBasicsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildBasicsCandidate(rng);
      if (validateBasicsParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-basics.compute-interest.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateBasicsParams,

  referenceCheck(params, answerKey) {
    const expr = params.target === "interest_amount" ? `(${params.startCapital}*${params.percent})/100` : `(${params.startCapital}*(100+${params.percent}))/100`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-6);
  },

  buildPromptDa(params) {
    // Confirmed reproducible duplication: "question" used to already
    // say "efter én termin" for the final_balance branch, and the
    // template appended "efter én ${terminNoun}" again right after it —
    // "...saldoen (slutkapitalen) efter én termin efter én kvartal?".
    const question = params.target === "interest_amount" ? "rentetilskrivningen (i kr.)" : "saldoen (slutkapitalen)";
    return `Du sætter ${formatKr(params.startCapital)} ind på en opsparingskonto med en rente på ${params.percent} % pr. ${params.terminNoun}. Hvor stor er ${question} efter ${TERMIN_NUMERAL[params.terminNoun]} ${params.terminNoun}?`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.target === "interest_amount") {
      return { kind: "decimal", expected: (params.startCapital * params.percent) / 100, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: (params.startCapital * (100 + params.percent)) / 100, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const interest = (params.startCapital * params.percent) / 100;
    const final = (params.startCapital * (100 + params.percent)) / 100;
    return `Rentetilskrivningen er ${params.percent} % af startkapitalen: ${params.percent}/100 · ${params.startCapital} = ${formatKr(interest)} Slutkapitalen er startkapital plus rente: ${formatKr(params.startCapital)} + ${formatKr(interest)} = ${formatKr(final)}`;
  },

  buildHintsDa(params) {
    return [`Rentetilskrivningen er renten (som decimaltal) ganget med startkapitalen: (${params.percent}/100) · ${params.startCapital}.`];
  },
};

// ---------------------------------------------------------------------------
// interest-compound.year-by-year.v1 — HF-MAT-C-08-02
// ---------------------------------------------------------------------------

export type InterestYearByYearParams = { startCapital: number; percent: number; askYear: 2 | 3 };

function buildYearByYearCandidate(rng: Rng): InterestYearByYearParams {
  const startCapital = randInt(rng, 5, 500) * 10;
  const percent = randInt(rng, 2, 15);
  const askYear = (rng() < 0.5 ? 2 : 3) as 2 | 3;
  return { startCapital, percent, askYear };
}

function validateYearByYearParams(params: InterestYearByYearParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.startCapital) || params.startCapital <= 0) issues.push("startCapital must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  if (params.askYear !== 2 && params.askYear !== 3) issues.push("askYear must be 2 or 3");
  return issues;
}

/** Returns each year's interest earned (in øre), year 1 through `years`,
 * by applying the percentage sequentially to the running balance. */
function yearlyInterestOre(startCapital: number, percent: number, years: number): number[] {
  const results: number[] = [];
  let ore = startCapital * 100;
  for (let year = 0; year < years; year++) {
    const nextOre = applyPercentToOre(ore, percent);
    results.push(nextOre - ore);
    ore = nextOre;
  }
  return results;
}

export const interestYearByYearFamily: ExerciseFamilyDefinition<InterestYearByYearParams, DecimalField> = {
  familyId: "interest-compound.year-by-year.v1",
  generatorVersion: "interest-compound-year-by-year-v1",
  supportedLessonCodes: ["HF-MAT-C-08-02"],
  requiredConcepts: ["rentes-rente-aar-for-aar"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestYearByYearParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildYearByYearCandidate(rng);
      if (validateYearByYearParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-compound.year-by-year.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateYearByYearParams,

  // Recomputes the same year-by-year øre rounding via Math.round directly
  // (independent of `applyPercentToOre`'s own floor((x+50)/100) round-
  // half-up trick) — the two should always agree for positive amounts,
  // so a divergence would reveal a bug in one of the two roundings.
  referenceCheck(params, answerKey) {
    let ore = params.startCapital * 100;
    let interestOre = 0;
    for (let year = 0; year < params.askYear; year++) {
      const nextOre = Math.round((ore * (100 + params.percent)) / 100);
      interestOre = nextOre - ore;
      ore = nextOre;
    }
    return verifyByRecomputation(answerKey.expected, interestOre / 100, 1e-9, "interest-compound.year-by-year (Math.round variant)");
  },

  buildPromptDa(params) {
    return `En opsparing starter med ${formatKr(params.startCapital)} og får ${params.percent} % i rente hvert år, som bliver stående på kontoen (rentes rente). Hvor mange kroner er selve rentetilskrivningen i år ${params.askYear} — altså IKKE den samlede saldo, men beløbet der tilskrives det pågældende år?`;
  },

  buildAnswerKey(params): DecimalField {
    const interests = yearlyInterestOre(params.startCapital, params.percent, params.askYear);
    const expected = interests[params.askYear - 1] / 100;
    return { kind: "decimal", expected, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const interests = yearlyInterestOre(params.startCapital, params.percent, params.askYear);
    const lines = interests.map((ore, i) => `år ${i + 1}: ${formatKr(ore / 100)}`).join(", ");
    const askedAmount = interests[params.askYear - 1] / 100;
    return `Rentetilskrivningerne hvert år er: ${lines} De er forskellige, selv om renten (${params.percent} %) er konstant, fordi renten i hvert år beregnes af den NYE kapital, som også indeholder tidligere års renter. I år ${params.askYear} er rentetilskrivningen derfor ${formatKr(askedAmount)}`;
  },

  buildHintsDa(params) {
    return [`Beregn saldoen år for år: hvert år lægges ${params.percent} % af den AKTUELLE saldo til — ikke ${params.percent} % af den oprindelige startkapital.`];
  },

  // The exact mistake this lesson exists to correct: computing percent%
  // of the ORIGINAL startCapital every year (the same amount year after
  // year, as if it were simpel rente) instead of percent% of that year's
  // own, already-grown balance. askYear is always 2 or 3 (never 1), so
  // this wrong value can never coincide with the real year-1 amount —
  // still checked against the real expected value for this instance.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const interests = yearlyInterestOre(params.startCapital, params.percent, params.askYear);
    const expected = interests[params.askYear - 1] / 100;
    const sameEveryYear = (params.startCapital * params.percent) / 100;
    if (sameEveryYear === expected) return undefined;
    if (Math.abs(num - sameEveryYear) < 1e-9) {
      return `Det ligner, du har beregnet ${params.percent} % af den OPRINDELIGE startkapital (samme beløb hvert år) — men ved rentes rente beregnes renten hvert år af den NYE, allerede voksede saldo.`;
    }
    return undefined;
  },
};
