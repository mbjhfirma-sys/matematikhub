import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";

/**
 * number-sets.classify.v1 — HF-MAT-C-01-01 ("Talmængder"). A genuinely
 * different interaction from the other arithmetic-domain families: the
 * student selects ALL the number sets a given number belongs to (a
 * multi-select, not a single numeric answer), since the manuscript's own
 * teaching point is precisely that a number can be a member of several
 * sets at once. Not reusing `answer-kinds.ts`'s `AnswerField` grader (that
 * grades a single scalar/expression) — the answer key here is its own
 * small shape, `LabelSetAnswerKey`, graded by exact set comparison in
 * `single-answer-action.ts`.
 *
 * Six source categories, chosen to directly cover the manuscript's two
 * "surprising" teaching points: a square root is NOT automatically
 * irrational (perfect_square_root resolves to a whole number, and is
 * therefore in every set up to reelt), and one number can belong to
 * multiple sets simultaneously.
 */

export type NumberSetLabel = "naturligt tal" | "helt tal" | "rationalt tal" | "irrationalt tal" | "reelt tal";
export const ALL_NUMBER_SET_LABELS: readonly NumberSetLabel[] = [
  "naturligt tal",
  "helt tal",
  "rationalt tal",
  "irrationalt tal",
  "reelt tal",
];

type Category = "natural" | "negative_integer" | "fraction_decimal" | "negative_fraction_decimal" | "irrational_root" | "perfect_square_root";
const CATEGORIES: readonly Category[] = [
  "natural",
  "negative_integer",
  "fraction_decimal",
  "negative_fraction_decimal",
  "irrational_root",
  "perfect_square_root",
];

const NON_PERFECT_SQUARE_RADICANDS = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20] as const;
const PERFECT_SQUARE_RADICANDS = [4, 9, 16, 25, 36, 49, 64, 81, 100] as const;
const NICE_DECIMALS = [0.5, 0.25, 0.75, 0.2, 0.4, 0.6, 0.8, 0.125, 0.375, 0.625, 0.875, 0.1, 0.3, 0.7, 0.05] as const;

export type NumberSetClassifyParams = { category: Category; value: number };

function buildCandidate(rng: Rng): NumberSetClassifyParams {
  const category = pick(rng, CATEGORIES);
  switch (category) {
    case "natural":
      return { category, value: randInt(rng, 1, 20) };
    case "negative_integer":
      return { category, value: -randInt(rng, 1, 20) };
    case "fraction_decimal":
      return { category, value: pick(rng, NICE_DECIMALS) };
    case "negative_fraction_decimal":
      return { category, value: -pick(rng, NICE_DECIMALS) };
    case "irrational_root":
      return { category, value: pick(rng, NON_PERFECT_SQUARE_RADICANDS) };
    case "perfect_square_root":
      return { category, value: pick(rng, PERFECT_SQUARE_RADICANDS) };
  }
}

function validateParams(params: NumberSetClassifyParams): string[] {
  const issues: string[] = [];
  if (params.category === "natural" && !(Number.isInteger(params.value) && params.value >= 1)) issues.push("natural must be a positive whole number");
  if (params.category === "negative_integer" && !(Number.isInteger(params.value) && params.value < 0)) issues.push("negative_integer must be a negative whole number");
  if (params.category === "irrational_root") {
    const sqrt = Math.sqrt(params.value);
    if (Number.isInteger(sqrt)) issues.push("irrational_root radicand must not be a perfect square");
  }
  if (params.category === "perfect_square_root") {
    const sqrt = Math.sqrt(params.value);
    if (!Number.isInteger(sqrt)) issues.push("perfect_square_root radicand must be a perfect square");
  }
  return issues;
}

/** The single source of truth for which sets a generated value belongs to
 * — both the answer key and the explanation are pure projections of this,
 * so they can never disagree with each other. */
function correctLabels(params: NumberSetClassifyParams): NumberSetLabel[] {
  switch (params.category) {
    case "natural":
      return ["naturligt tal", "helt tal", "rationalt tal", "reelt tal"];
    case "negative_integer":
      return ["helt tal", "rationalt tal", "reelt tal"];
    case "fraction_decimal":
    case "negative_fraction_decimal":
      return ["rationalt tal", "reelt tal"];
    case "irrational_root":
      return ["irrationalt tal", "reelt tal"];
    case "perfect_square_root":
      return ["naturligt tal", "helt tal", "rationalt tal", "reelt tal"];
  }
}

function formatValue(params: NumberSetClassifyParams): string {
  if (params.category === "irrational_root" || params.category === "perfect_square_root") return `√${params.value}`;
  return String(params.value).replace(".", ",");
}

export type LabelSetAnswerKey = { kind: "label-set"; accepted: NumberSetLabel[] };

const MAX_GENERATION_ATTEMPTS = 20;

export const numberSetsClassifyFamily: ExerciseFamilyDefinition<NumberSetClassifyParams, LabelSetAnswerKey> = {
  familyId: "number-sets.classify.v1",
  generatorVersion: "number-sets-classify-v1",
  supportedLessonCodes: ["HF-MAT-C-01-01"],
  requiredConcepts: ["talmaengder", "naturlige-hele-rationale-reelle-tal", "rodtegn-goer-ikke-automatisk-irrationalt"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): NumberSetClassifyParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("number-sets.classify.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Independent of `correctLabels`'s own per-category lookup table: re-
  // derives set membership from the actual mathematical invariants
  // (integer-ness, sign, perfect-square-ness of the radicand) instead of
  // branching on `category` the same way the generator itself does.
  referenceCheck(params, answerKey) {
    const isIrrationalRoot = params.category === "irrational_root";
    const expected: NumberSetLabel[] = [];
    if (isIrrationalRoot) {
      expected.push("irrationalt tal", "reelt tal");
    } else {
      const effectiveValue = params.category === "perfect_square_root" ? Math.sqrt(params.value) : params.value;
      if (Number.isInteger(effectiveValue) && effectiveValue >= 1) expected.push("naturligt tal");
      if (Number.isInteger(effectiveValue)) expected.push("helt tal");
      expected.push("rationalt tal", "reelt tal");
    }
    const claimed = new Set(answerKey.accepted);
    const mismatch = expected.length !== claimed.size || expected.some((label) => !claimed.has(label));
    if (mismatch) {
      return { ok: false, detail: `independently-derived sets {${expected.join(", ")}} do not match claimed accepted sets {${answerKey.accepted.join(", ")}}` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `Hvilke talmængder hører ${formatValue(params)} til? Vælg alle der passer.`;
  },

  buildAnswerKey(params): LabelSetAnswerKey {
    return { kind: "label-set", accepted: correctLabels(params) };
  },

  buildExplanationDa(params) {
    const labels = correctLabels(params);
    const display = formatValue(params);
    if (params.category === "perfect_square_root") {
      return `${display} = ${Math.sqrt(params.value)}, så selvom der står et rodtegn, er tallet et helt tal. Det hører til: ${labels.join(", ")}.`;
    }
    if (params.category === "irrational_root") {
      return `${display} kan ikke skrives som en brøk mellem to hele tal, så det er irrationalt. Det hører til: ${labels.join(", ")}.`;
    }
    return `${display} hører til: ${labels.join(", ")}.`;
  },

  buildHintsDa(params) {
    if (params.category === "perfect_square_root" || params.category === "irrational_root") {
      return ["Et rodtegn gør ikke i sig selv et tal irrationalt — se på selve værdien af tallet."];
    }
    return ["Et tal kan høre til flere talmængder på samme tid. Start med den mindste mængde (naturligt tal) og arbejd dig udad."];
  },
};
