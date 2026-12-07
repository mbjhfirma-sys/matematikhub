import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * probability.outcome-space.v1 — serves HF-MAT-C-22-03 ("Udfald og
 * udfaldsrum"): find the SIZE of the outcome space U for a described
 * random experiment, directly modeled on the manuscript's own 6 scenarios
 * (one die, one coin, two ordered coins, two coins counting heads, a bag
 * of colors, two dice summed). The manuscript's own point — that how you
 * register the result changes U, even for the same physical experiment —
 * is reflected in the two coin-toss scenarios sharing the same physical
 * setup but different |U|.
 */

const SCENARIO_VALUES = ["one-die", "one-coin", "two-coins-ordered", "two-coins-count-heads", "bag-of-colors", "two-dice-sum"] as const;
type Scenario = (typeof SCENARIO_VALUES)[number];

type FixedScenario = { scenario: Exclude<Scenario, "bag-of-colors"> };
type BagScenario = { scenario: "bag-of-colors"; colorCount: number };
export type OutcomeSpaceParams = FixedScenario | BagScenario;

const COLOR_NAMES = ["rød", "blå", "grøn", "gul", "lilla"];

function buildCandidate(rng: Rng): OutcomeSpaceParams {
  const scenario = pick(rng, SCENARIO_VALUES);
  if (scenario === "bag-of-colors") return { scenario, colorCount: randInt(rng, 2, 5) };
  return { scenario };
}

function validateParams(params: OutcomeSpaceParams): string[] {
  const issues: string[] = [];
  if (params.scenario === "bag-of-colors" && (!Number.isInteger(params.colorCount) || params.colorCount < 2 || params.colorCount > 5)) {
    issues.push("colorCount must be an integer between 2 and 5");
  }
  return issues;
}

/** Independent derivation via actual enumeration/dedup, a genuinely
 * different mechanism from `buildAnswerKey`'s own closed-form counting —
 * used only as this family's reference-check oracle. */
function enumeratedOutcomeSpaceSize(params: OutcomeSpaceParams): number {
  if (params.scenario === "one-die") return [1, 2, 3, 4, 5, 6].length;
  if (params.scenario === "one-coin") return ["krone", "plat"].length;
  if (params.scenario === "two-coins-ordered") {
    const outcomes: string[] = [];
    for (const first of ["krone", "plat"]) for (const second of ["krone", "plat"]) outcomes.push(`${first}-${second}`);
    return outcomes.length;
  }
  if (params.scenario === "two-coins-count-heads") {
    const headCounts = new Set<number>();
    for (const first of ["krone", "plat"]) for (const second of ["krone", "plat"]) headCounts.add([first, second].filter((side) => side === "krone").length);
    return headCounts.size;
  }
  if (params.scenario === "two-dice-sum") {
    const sums = new Set<number>();
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) sums.add(a + b);
    return sums.size;
  }
  return COLOR_NAMES.slice(0, (params as BagScenario).colorCount).length;
}

function closedFormOutcomeSpaceSize(params: OutcomeSpaceParams): number {
  if (params.scenario === "one-die") return 6;
  if (params.scenario === "one-coin") return 2;
  if (params.scenario === "two-coins-ordered") return 2 ** 2;
  if (params.scenario === "two-coins-count-heads") return 2 + 1; // n coins -> n+1 possible head-counts
  if (params.scenario === "two-dice-sum") return 12 - 2 + 1; // largest sum minus smallest sum, inclusive
  return (params as BagScenario).colorCount;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityOutcomeSpaceFamily: ExerciseFamilyDefinition<OutcomeSpaceParams, DecimalField> = {
  familyId: "probability.outcome-space.v1",
  generatorVersion: "probability-outcome-space-v1",
  supportedLessonCodes: ["HF-MAT-C-22-03"],
  requiredConcepts: ["udfald", "udfaldsrum", "registrering-bestemmer-udfaldsrum"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): OutcomeSpaceParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.outcome-space.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, enumeratedOutcomeSpaceSize(params), 0, "probability.outcome-space.v1");
  },

  buildPromptDa(params) {
    if (params.scenario === "one-die") return "Vi kaster en fair terning én gang og registrerer, hvor mange øjne der kommer op. Hvor mange udfald er der i udfaldsrummet U?";
    if (params.scenario === "one-coin") return "Vi kaster en mønt én gang og registrerer, om den viser krone eller plat. Hvor mange udfald er der i udfaldsrummet U?";
    if (params.scenario === "two-coins-ordered") return "Vi kaster en mønt to gange og registrerer rækkefølgen (fx krone-plat er forskelligt fra plat-krone). Hvor mange udfald er der i udfaldsrummet U?";
    if (params.scenario === "two-coins-count-heads") return "Vi kaster en mønt to gange, men registrerer kun, hvor mange gange vi fik krone (0, 1 eller 2). Hvor mange udfald er der i udfaldsrummet U?";
    if (params.scenario === "two-dice-sum") return "Vi kaster to terninger og registrerer kun summen af øjnene. Hvor mange forskellige udfald (summer) er der i udfaldsrummet U?";
    const colorCount = (params as BagScenario).colorCount;
    const colors = COLOR_NAMES.slice(0, colorCount).join(", ");
    return `En pose indeholder kugler i ${colorCount} forskellige farver (${colors}). Vi trækker én kugle og registrerer kun dens farve. Hvor mange udfald er der i udfaldsrummet U?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: closedFormOutcomeSpaceSize(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.scenario === "one-die") return "Terningen har seks sider, og hver side er et muligt udfald: U = {1, 2, 3, 4, 5, 6}. Der er 6 udfald.";
    if (params.scenario === "one-coin") return "Mønten har to sider, og hver side er et muligt udfald: U = {krone, plat}. Der er 2 udfald.";
    if (params.scenario === "two-coins-ordered")
      return "Når rækkefølgen registreres, er krone-plat og plat-krone to FORSKELLIGE udfald. U = {krone-krone, krone-plat, plat-krone, plat-plat}. Der er 4 udfald.";
    if (params.scenario === "two-coins-count-heads")
      return "Her registrerer vi kun ANTALLET af kroner, ikke rækkefølgen. Antallet kan være 0, 1 eller 2. U = {0, 1, 2}. Der er 3 udfald — selvom det fysiske forsøg er det samme som ved rækkefølge-registrering, giver en anden registrering et andet udfaldsrum.";
    if (params.scenario === "two-dice-sum")
      return "Den mindste sum er 1+1=2, og den største er 6+6=12. Alle hele tal fra 2 til 12 kan forekomme som sum. Der er 12−2+1 = 11 forskellige udfald.";
    const colorCount = (params as BagScenario).colorCount;
    return `Vi registrerer kun farven, ikke hvilken bestemt kugle vi trak. Der er ${colorCount} forskellige farver i posen, så U har ${colorCount} udfald — uanset hvor mange kugler der er af hver farve.`;
  },

  buildHintsDa(params) {
    if (params.scenario === "two-coins-count-heads") return ["Spørg: hvad registrerer vi helt præcist — rækkefølgen, eller blot et antal? Det afgør, hvor mange forskellige udfald der er."];
    if (params.scenario === "bag-of-colors") return ["Udfaldsrummet afhænger kun af, hvor mange FORSKELLIGE farver der er at vælge imellem, ikke af antallet af kugler i hver farve."];
    return ["Skriv alle de mulige, forskellige resultater op, og tæl dem — det er udfaldsrummet."];
  },

  boundaryParams() {
    return [
      { scenario: "one-die" }, // manuscript 22-03: |U|=6
      { scenario: "two-coins-ordered" }, // manuscript 22-03: |U|=4
      { scenario: "two-coins-count-heads" }, // manuscript 22-03: |U|=3 (same physical setup, different registration)
      { scenario: "bag-of-colors", colorCount: 3 }, // manuscript's own "prøv selv": rød/blå/grøn, |U|=3
    ];
  },
};
