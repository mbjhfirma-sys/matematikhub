import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField, RationalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * number-representations.convert.v1 — HF-MAT-C-01-06 ("Decimaltal og
 * forskellige repræsentationer af tal"). A curated list of "nice" values —
 * every one a fraction that terminates cleanly as a decimal, matching the
 * manuscript's own worked examples (1/4, 3/5, 3/8, 1/8, ...) — rather than
 * a randomly constructed fraction, which would routinely produce a
 * non-terminating decimal this lesson hasn't taught yet. One of the three
 * representations (fraction/decimal/percent) is given; a different one is
 * asked for.
 */

type Representation = "fraction" | "decimal" | "percent";
const REPRESENTATIONS: readonly Representation[] = ["fraction", "decimal", "percent"];

// [numerator, denominator (already in lowest terms), decimal, percent]
const NICE_VALUES: readonly [number, number, number, number][] = [
  [1, 2, 0.5, 50],
  [1, 4, 0.25, 25],
  [3, 4, 0.75, 75],
  [1, 5, 0.2, 20],
  [2, 5, 0.4, 40],
  [3, 5, 0.6, 60],
  [4, 5, 0.8, 80],
  [1, 8, 0.125, 12.5],
  [3, 8, 0.375, 37.5],
  [5, 8, 0.625, 62.5],
  [7, 8, 0.875, 87.5],
  [1, 10, 0.1, 10],
  [3, 10, 0.3, 30],
  [7, 10, 0.7, 70],
  [1, 20, 0.05, 5],
  [1, 25, 0.04, 4],
];

export type NumberRepresentationsParams = {
  numerator: number;
  denominator: number;
  decimal: number;
  percent: number;
  given: Representation;
  asked: Representation;
};

function buildCandidate(rng: Rng): NumberRepresentationsParams {
  const [numerator, denominator, decimal, percent] = pick(rng, NICE_VALUES);
  const given = pick(rng, REPRESENTATIONS);
  const remaining = REPRESENTATIONS.filter((r) => r !== given);
  const asked = pick(rng, remaining);
  return { numerator, denominator, decimal, percent, given, asked };
}

function validateParams(params: NumberRepresentationsParams): string[] {
  const issues: string[] = [];
  if (params.given === params.asked) issues.push("given and asked representation must differ");
  const found = NICE_VALUES.find(
    ([n, d, dec, pct]) => n === params.numerator && d === params.denominator && dec === params.decimal && pct === params.percent,
  );
  if (!found) issues.push("value is not one of the curated terminating-decimal fractions");
  return issues;
}

function formatGiven(params: NumberRepresentationsParams): string {
  switch (params.given) {
    case "fraction":
      return `brøken ${params.numerator}/${params.denominator}`;
    case "decimal":
      return `decimaltallet ${String(params.decimal).replace(".", ",")}`;
    case "percent":
      return `${String(params.percent).replace(".", ",")} %`;
  }
}

function askedLabel(asked: Representation): string {
  return { fraction: "som en forkortet brøk", decimal: "som et decimaltal", percent: "som en procent" }[asked];
}

const MAX_GENERATION_ATTEMPTS = 20;

export const numberRepresentationsConvertFamily: ExerciseFamilyDefinition<
  NumberRepresentationsParams,
  DecimalField | RationalField
> = {
  familyId: "number-representations.convert.v1",
  generatorVersion: "number-representations-v1",
  supportedLessonCodes: ["HF-MAT-C-01-06"],
  requiredConcepts: ["brøk-decimal-procent-samme-værdi", "forkortning-af-brøker"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): NumberRepresentationsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("number-representations.convert.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Independent of NICE_VALUES itself: recomputes decimal and percent
  // directly from numerator/denominator and checks them against the
  // table row, catching a mismatched entry the table's own internal
  // consistency wouldn't otherwise be checked against.
  referenceCheck(params) {
    const recomputedDecimal = params.numerator / params.denominator;
    if (Math.abs(recomputedDecimal - params.decimal) > 1e-9) {
      return { ok: false, detail: `${params.numerator}/${params.denominator} = ${recomputedDecimal}, but the table row has decimal ${params.decimal}` };
    }
    const recomputedPercent = recomputedDecimal * 100;
    if (Math.abs(recomputedPercent - params.percent) > 1e-9) {
      return { ok: false, detail: `${params.decimal} as a percent is ${recomputedPercent}, but the table row has percent ${params.percent}` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `Skriv ${formatGiven(params)} ${askedLabel(params.asked)}.`;
  },

  buildAnswerKey(params): DecimalField | RationalField {
    if (params.asked === "fraction") return { kind: "rational", numerator: params.numerator, denominator: params.denominator };
    if (params.asked === "decimal") return { kind: "decimal", expected: params.decimal, decimalPlaces: 3, absoluteTolerance: 0 };
    return { kind: "decimal", expected: params.percent, decimalPlaces: 1, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    // Previously prefixed with "${formatGiven(params)} svarer til:" —
    // circular for 2 of the 3 "given" cases, since formatGiven repeats
    // the exact value already restated inside the list that follows
    // (e.g. "5 % svarer til: ..., og 5 %."). Stating the three forms
    // plainly, without singling the given one back out, reads cleanly
    // regardless of which representation the student started from.
    return `Brøken ${params.numerator}/${params.denominator}, decimaltallet ${String(params.decimal).replace(".", ",")} og ${String(params.percent).replace(".", ",")} % er alle den samme størrelse.`;
  },

  buildHintsDa(params) {
    if (params.asked === "percent") return ["Procent betyder 'per hundrede' — omregn først til decimaltal, og gang derefter med 100."];
    if (params.asked === "decimal") return ["Brøkstregen betyder division: divider tælleren med nævneren."];
    return [`Skriv tallet som en brøk med 100 (eller en passende tierpotens) i nævneren, og forkort derefter.`];
  },
};
