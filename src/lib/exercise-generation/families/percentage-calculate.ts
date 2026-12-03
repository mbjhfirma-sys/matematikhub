import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * Three HF-MAT-C-07 families sharing this file — "beregn en procentdel",
 * "beregn procentandelen" and "beregn den oprindelige størrelse" — each a
 * direct application of §07-02/07-03/07-04's own named arithmetic, never a
 * general solver. All three keep the generated answer exact by generating
 * the WHOLE-NUMBER quantity the question will ask for first, then
 * deriving every other displayed number from it with pure integer
 * arithmetic (so `(part·100)/whole` or `original·(100±percent)/100`
 * always lands on an exact value, never a repeating decimal).
 */

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// ---------------------------------------------------------------------------
// percentage-calculate.of-quantity.v1 — HF-MAT-C-07-02
// ---------------------------------------------------------------------------

type QuantityScenario = "discount_amount" | "salary_raise_amount" | "students_count" | "population_share_count";

const COUNT_SCENARIOS: readonly QuantityScenario[] = ["students_count", "population_share_count"];
const NICE_PERCENTS_FOR_COUNTS = [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90] as const;

export type PercentageOfQuantityParams = { scenario: QuantityScenario; percent: number; baseAmount: number };

function buildOfQuantityCandidate(rng: Rng): PercentageOfQuantityParams {
  const scenario = pick(rng, ["discount_amount", "salary_raise_amount", "students_count", "population_share_count"] as const);
  if (COUNT_SCENARIOS.includes(scenario)) {
    const percent = pick(rng, NICE_PERCENTS_FOR_COUNTS);
    const requiredMultiple = 100 / gcd(100, percent);
    const baseAmount = requiredMultiple * randInt(rng, 2, 40);
    return { scenario, percent, baseAmount };
  }
  const percent = randInt(rng, 2, 95);
  const baseAmount = randInt(rng, 2, 50) * 10;
  return { scenario, percent, baseAmount };
}

function validateOfQuantityParams(params: PercentageOfQuantityParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.percent) || params.percent <= 0 || params.percent >= 100) issues.push("percent must be an integer in (0, 100)");
  if (!Number.isInteger(params.baseAmount) || params.baseAmount <= 0) issues.push("baseAmount must be a positive integer");
  if (COUNT_SCENARIOS.includes(params.scenario) && (params.percent * params.baseAmount) % 100 !== 0) {
    issues.push("count scenario must produce a whole-number answer");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const percentageCalculateOfQuantityFamily: ExerciseFamilyDefinition<PercentageOfQuantityParams, DecimalField> = {
  familyId: "percentage-calculate.of-quantity.v1",
  generatorVersion: "percentage-calculate-of-quantity-v1",
  supportedLessonCodes: ["HF-MAT-C-07-02"],
  requiredConcepts: ["procentdel-af-en-stoerrelse"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageOfQuantityParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildOfQuantityCandidate(rng);
      if (validateOfQuantityParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-calculate.of-quantity.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateOfQuantityParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.percent}*${params.baseAmount})/100`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    switch (params.scenario) {
      case "discount_amount":
        return `En jakke koster ${formatKr(params.baseAmount)} Der er ${params.percent} % rabat. Hvor mange kroner udgør rabatten?`;
      case "salary_raise_amount":
        return `En løn på ${formatKr(params.baseAmount)} om måneden skal stige med ${params.percent} %. Hvor mange kroner stiger lønnen med?`;
      case "students_count":
        return `Der går ${params.baseAmount} elever på skolen. ${params.percent} % af dem cykler til skole. Hvor mange elever cykler til skole?`;
      case "population_share_count":
        return `En by har ${params.baseAmount} indbyggere. ${params.percent} % af indbyggerne er under 18 år. Hvor mange indbyggere er under 18 år?`;
    }
  },

  buildAnswerKey(params): DecimalField {
    const expected = (params.percent * params.baseAmount) / 100;
    const isCount = COUNT_SCENARIOS.includes(params.scenario);
    return { kind: "decimal", expected, decimalPlaces: isCount ? 0 : 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const expected = (params.percent * params.baseAmount) / 100;
    const decimal = params.percent / 100;
    // Confirmed reproducible bug: "unit" already ended in "." for the kr.
    // scenarios, and the template appended its OWN closing "." right
    // after it, producing a visible double period ("229,6 kr.."). Dropped
    // the period from "unit" itself so the template's single trailing
    // "." is the only one.
    const unit = COUNT_SCENARIOS.includes(params.scenario) ? "" : " kr";
    return `Omregn ${params.percent} % til decimaltal: ${params.percent}/100 = ${formatNumberDa(decimal)}. Multiplicer med den samlede størrelse: ${formatNumberDa(decimal)} · ${params.baseAmount} = ${formatNumberDa(expected)}${unit}.`;
  },

  buildHintsDa(params) {
    return [
      "Omregn procenten til decimaltal (divider med 100), og multiplicer derefter med den samlede størrelse.",
      `${params.percent} % = ${params.percent}/100 = ${formatNumberDa(params.percent / 100)}. Gang dette tal med ${params.baseAmount}.`,
    ];
  },

  // The two mistakes a wrong numeric answer can concretely reveal: forgot
  // to divide by 100 at all (multiplied the whole numbers together), or
  // divided by 10 instead of 100 (treated "procent" as "tiendedel"). Only
  // fires when the submission actually matches one of these exact wrong
  // formulas within float tolerance — any other wrong answer stays
  // "uncertain" rather than guessing.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const forgotToDivide = params.percent * params.baseAmount;
    const dividedByTenInstead = forgotToDivide / 10;
    if (Math.abs(num - forgotToDivide) < 1e-9) {
      return "Det ligner, du har ganget procenten og beløbet direkte sammen uden at omregne procenten til decimaltal først (divider med 100).";
    }
    if (Math.abs(num - dividedByTenInstead) < 1e-9) {
      return "Det ligner, du har divideret med 10 i stedet for 100 — procent betyder hundrededele, ikke tiendedele.";
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// percentage-calculate.share.v1 — HF-MAT-C-07-03
// ---------------------------------------------------------------------------

type ShareScenario = { wholeNoun: string; predicateDa: string };

const SHARE_SCENARIOS: readonly ShareScenario[] = [
  { wholeNoun: "elever", predicateDa: "cykler til skole" },
  { wholeNoun: "indbyggere", predicateDa: "bor i en lejlighed" },
  { wholeNoun: "kunder", predicateDa: "handler online" },
  { wholeNoun: "biler", predicateDa: "er eldrevne" },
];

const NICE_SHARE_PERCENTS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90] as const;

export type PercentageShareParams = { scenario: ShareScenario; whole: number; part: number; percent: number };

function buildShareCandidate(rng: Rng): PercentageShareParams {
  const scenario = pick(rng, SHARE_SCENARIOS);
  const percent = pick(rng, NICE_SHARE_PERCENTS);
  const requiredMultiple = 100 / gcd(100, percent);
  const whole = requiredMultiple * randInt(rng, 2, 15);
  const part = (percent * whole) / 100;
  return { scenario, whole, part, percent };
}

function validateShareParams(params: PercentageShareParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.whole) || params.whole <= 0) issues.push("whole must be a positive integer");
  if (!Number.isInteger(params.part) || params.part <= 0 || params.part > params.whole) issues.push("part must be a positive integer not exceeding whole");
  if (params.part * 100 !== params.percent * params.whole) issues.push("percent must equal part/whole * 100 exactly");
  return issues;
}

export const percentageCalculateShareFamily: ExerciseFamilyDefinition<PercentageShareParams, DecimalField> = {
  familyId: "percentage-calculate.share.v1",
  generatorVersion: "percentage-calculate-share-v1",
  supportedLessonCodes: ["HF-MAT-C-07-03"],
  requiredConcepts: ["procentandel-del-helhed"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageShareParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildShareCandidate(rng);
      if (validateShareParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-calculate.share.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateShareParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.part}*100)/${params.whole}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `${params.whole} ${params.scenario.wholeNoun} er med i en undersøgelse. ${params.part} af dem ${params.scenario.predicateDa}. Hvor mange procent af ${params.scenario.wholeNoun} er det?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.percent, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return `Del divideret med helhed: ${params.part}/${params.whole} = ${formatNumberDa(params.part / params.whole)}. Gang med 100 for at få procent: ${formatNumberDa(params.part / params.whole)} · 100 = ${params.percent} %.`;
  },

  buildHintsDa(params) {
    return [
      "Divider delen med helheden, og gang resultatet med 100. Pas på ikke at bytte om på del og helhed.",
      `${params.part} divideret med ${params.whole} giver decimaltallet. Gang det med 100.`,
    ];
  },

  // Swapped part and whole — divided the whole by the part instead of
  // the part by the whole. Only possible to confuse when part != whole
  // (validateParams already guarantees part <= whole; when part === whole
  // the swapped formula gives the same 100% either way).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.part === params.whole) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const swapped = (params.whole / params.part) * 100;
    if (Math.abs(num - swapped) < 1e-9) {
      return `Det ligner, du har byttet om på del og helhed (${params.whole}/${params.part} i stedet for ${params.part}/${params.whole}) — delen skal altid divideres med helheden, ikke omvendt.`;
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// percentage-calculate.find-original.v1 — HF-MAT-C-07-04
// ---------------------------------------------------------------------------

type OriginalScenario = "discount" | "increase";

export type PercentageFindOriginalParams = { scenario: OriginalScenario; original: number; percent: number; resultNumerator: number };

function buildFindOriginalCandidate(rng: Rng): PercentageFindOriginalParams {
  const scenario: OriginalScenario = rng() < 0.5 ? "discount" : "increase";
  const percent = scenario === "discount" ? randInt(rng, 5, 70) : randInt(rng, 5, 60);
  const original = randInt(rng, 5, 300) * 10;
  const factorPercent = scenario === "discount" ? 100 - percent : 100 + percent;
  const resultNumerator = original * factorPercent; // result = resultNumerator / 100, always exact to 2dp
  return { scenario, original, percent, resultNumerator };
}

function validateFindOriginalParams(params: PercentageFindOriginalParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.original) || params.original <= 0) issues.push("original must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  if (params.scenario === "discount" && params.percent >= 100) issues.push("a discount percent must be below 100");
  const factorPercent = params.scenario === "discount" ? 100 - params.percent : 100 + params.percent;
  if (params.resultNumerator !== params.original * factorPercent) issues.push("resultNumerator must equal original * factorPercent exactly");
  return issues;
}

export const percentageCalculateFindOriginalFamily: ExerciseFamilyDefinition<PercentageFindOriginalParams, DecimalField> = {
  familyId: "percentage-calculate.find-original.v1",
  generatorVersion: "percentage-calculate-find-original-v1",
  supportedLessonCodes: ["HF-MAT-C-07-04"],
  requiredConcepts: ["omvendt-procentberegning"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageFindOriginalParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildFindOriginalCandidate(rng);
      if (validateFindOriginalParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-calculate.find-original.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateFindOriginalParams,

  referenceCheck(params, answerKey) {
    const factorPercent = params.scenario === "discount" ? 100 - params.percent : 100 + params.percent;
    const resultAmount = params.resultNumerator / 100;
    return verifyNumericExpressionValue(`(${resultAmount}*100)/${factorPercent}`, answerKey.expected, 1e-6);
  },

  buildPromptDa(params) {
    const resultAmount = params.resultNumerator / 100;
    if (params.scenario === "discount") {
      return `En vare er nedsat med ${params.percent} % og kostede derefter ${formatKr(resultAmount)} Hvad var den oprindelige pris?`;
    }
    return `En pris steg med ${params.percent} % og blev derefter ${formatKr(resultAmount)} Hvad var prisen, før den steg?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.original, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const resultAmount = params.resultNumerator / 100;
    if (params.scenario === "discount") {
      const remainingFraction = (100 - params.percent) / 100;
      return `Den betalte pris er (100 % − ${params.percent} %) = ${100 - params.percent} % af den oprindelige pris, altså faktoren ${formatNumberDa(remainingFraction)}. Du finder den oprindelige pris ved at dividere: ${formatKr(resultAmount)} / ${formatNumberDa(remainingFraction)} = ${formatKr(params.original)} Du må ikke blot trække ${params.percent} % af den NYE pris fra — det giver et forkert resultat.`;
    }
    const growthFraction = (100 + params.percent) / 100;
    return `Den nye pris er (100 % + ${params.percent} %) = ${100 + params.percent} % af den oprindelige pris, altså faktoren ${formatNumberDa(growthFraction)}. Du finder den oprindelige pris ved at dividere: ${formatKr(resultAmount)} / ${formatNumberDa(growthFraction)} = ${formatKr(params.original)} Du må ikke blot trække ${params.percent} % af den NYE pris fra — det giver et forkert resultat.`;
  },

  buildHintsDa(params) {
    const factorPercent = params.scenario === "discount" ? 100 - params.percent : 100 + params.percent;
    return [
      "Find hvilken andel af den oprindelige pris, du faktisk kender beløbet for, og divider med den andel — gang eller træk ikke bagfra i den nye pris.",
      `Den kendte pris svarer til ${factorPercent} % af den oprindelige pris, altså faktoren ${formatNumberDa(factorPercent / 100)}. Divider den kendte pris med denne faktor.`,
    ];
  },

  // The exact mistake buildExplanationDa already warns against: applying
  // the percentage to the NEW value (adding it back for a discount,
  // subtracting it for an increase) instead of dividing by the right
  // factor. Checked against the real `original` to rule out any
  // coincidental overlap for this specific instance before firing.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const resultAmount = params.resultNumerator / 100;
    const appliedToNewValue =
      params.scenario === "discount"
        ? resultAmount + (params.percent * resultAmount) / 100
        : resultAmount - (params.percent * resultAmount) / 100;
    if (appliedToNewValue === params.original) return undefined;
    if (Math.abs(num - appliedToNewValue) < 1e-9) {
      return `Det ligner, du har ${params.scenario === "discount" ? "lagt" : "trukket"} ${params.percent} % af den NYE pris ${params.scenario === "discount" ? "til" : "fra"} — men procenten skal regnes af den OPRINDELIGE pris, som du først skal finde. Divider i stedet.`;
    }
    return undefined;
  },
};
