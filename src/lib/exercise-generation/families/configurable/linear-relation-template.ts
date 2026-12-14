import { randInt, pick, type Rng } from "../../rng";
import type { DifficultyLevel, ExerciseFamilyDefinition, ExerciseFamilyId, PedagogicalActivityType } from "../../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../../quality/reference-checks";
import { configContentFingerprint } from "./config-fingerprint";

/**
 * Data-driven exercise authoring pilot §2 — the first reusable
 * configurable capability. `exponential-function.growth-factor.v1`
 * (a = 1 + r) and `percentage-rate.growth-factor.v1` (F = 1 + r) are the
 * SAME formula under two different notations/contexts; `function-
 * notation.evaluate.v1`/`function-values.evaluate.v1` (y = a·x + b) are
 * the same underlying shape again — one linear relation, evaluated in
 * either direction, with everything else (notation, numeric ranges,
 * which side is given, wording, difficulty, rounding, explanations,
 * hints, misconception feedback) a matter of configuration, never of
 * writing a new generator.
 *
 * The randomized quantity is always `base` (= x, the relation's own
 * input domain), regardless of which direction an instance asks about —
 * exactly what the two existing hand-written families already do
 * (`exponential-function-growth-factor.ts` always draws `percentSigned`
 * first, then EITHER shows it and asks for the factor, OR computes the
 * factor from it and asks for `percentSigned` back). A direction only
 * decides which of (x, y) is shown and which is asked for; it never
 * changes what's actually sampled.
 *
 * Deliberately does NOT replace either existing family: both keep their
 * own standalone implementation untouched (directive §2's own "preserve
 * all existing approved family IDs and their behavior... do not migrate
 * or replace existing families merely to demonstrate the new system").
 * This factory is additional, new capacity proven by `pilot-configs.ts`'s
 * five NEW configurations, not a rewrite of what already shipped.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type NumRange = { min: number; max: number; exclude?: readonly number[] };

function isFixed(value: number | NumRange): value is number {
  return typeof value === "number";
}

function resolveRanged(rng: Rng, value: number | NumRange): number {
  if (isFixed(value)) return value;
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    const candidate = randInt(rng, value.min, value.max);
    if (!value.exclude?.includes(candidate)) return candidate;
  }
  throw new Error("linear-relation-template: exhausted attempts drawing a value outside its own excluded set");
}

export type LinearRelationDirectionConfig = {
  /** Stable id stamped onto every generated instance's own params — lets
   * a rendered instance (and this factory's own misconception hook) know
   * which configured direction produced it without recomputing it. */
  id: string;
  /** true: the student is given x (`base`) and solves for
   * y = slope·x + intercept. false: the student is given y and solves
   * for x — y is still computed from a `base` drawn the same way. */
  solveForOutput: boolean;
};

export type LinearRelationView = {
  directionId: string;
  solveForOutput: boolean;
  slope: number;
  intercept: number;
  x: number;
  y: number;
  /** Whichever of x/y the student was actually shown. */
  given: number;
  /** Whichever of x/y the student must produce. */
  expected: number;
};

export type LinearRelationTemplateConfig = {
  familyId: ExerciseFamilyId;
  generatorVersion: string;
  supportedLessonCodes: readonly string[];
  requiredConcepts: readonly string[];
  pedagogicalPurpose: readonly PedagogicalActivityType[];

  /** y = slope·x + intercept. A fixed number keeps that coefficient
   * constant across every generated instance (growth-factor's own slope
   * is always 1); a range draws a fresh one per instance instead (a
   * genuinely varying linear-function-evaluation family). */
  slope: number | NumRange;
  intercept: number | NumRange;
  /** Range `base` (= x) is always drawn from, whichever direction an
   * instance ends up asking about. */
  domainRange: NumRange;
  /** Difficulty-aware override of `domainRange` — "standard" (no
   * difficulty passed, or no entry for the requested tier) always falls
   * back to `domainRange` exactly as configured. */
  difficultyDomainRange?: Partial<Record<DifficultyLevel, NumRange>>;
  directions: readonly LinearRelationDirectionConfig[];

  rounding: { decimalPlaces: number; absoluteTolerance: number };

  wording: {
    buildPromptDa: (view: LinearRelationView) => string;
    buildExplanationDa: (view: LinearRelationView) => string;
    buildHintsDa: (view: LinearRelationView) => string[];
    buildMisconceptionFeedbackDa?: (view: LinearRelationView, studentValue: number) => string | undefined;
  };

  /** Deliberately hand-picked extra edge cases for `boundaryParams`, in
   * the same spirit as `types.ts`'s own field of that name — every
   * direction's own `domainRange.min`/`.max` is always probed regardless. */
  extraBoundaryBase?: readonly number[];
};

export type LinearRelationParams = {
  directionId: string;
  solveForOutput: boolean;
  slope: number;
  intercept: number;
  base: number;
};

function buildView(params: LinearRelationParams): LinearRelationView {
  const { slope, intercept, base, solveForOutput } = params;
  const x = base;
  const y = slope * x + intercept;
  const given = solveForOutput ? x : y;
  const expected = solveForOutput ? y : x;
  return { directionId: params.directionId, solveForOutput, slope, intercept, x, y, given, expected };
}

function round(value: number, decimalPlaces: number): number {
  const factor = 10 ** decimalPlaces;
  return Math.round(value * factor) / factor;
}

export function createLinearRelationFamily(config: LinearRelationTemplateConfig): ExerciseFamilyDefinition<LinearRelationParams, DecimalField> {
  if (config.directions.length === 0) throw new Error(`${config.familyId}: at least one direction must be configured`);

  function resolveDomainRange(difficulty?: DifficultyLevel): NumRange {
    return (difficulty && config.difficultyDomainRange?.[difficulty]) ?? config.domainRange;
  }

  function buildCandidate(rng: Rng, difficulty?: DifficultyLevel): LinearRelationParams {
    const direction = pick(rng, config.directions);
    const slope = resolveRanged(rng, config.slope);
    const intercept = resolveRanged(rng, config.intercept);
    const base = resolveRanged(rng, resolveDomainRange(difficulty));
    return { directionId: direction.id, solveForOutput: direction.solveForOutput, slope, intercept, base };
  }

  function validateParams(params: LinearRelationParams): string[] {
    const issues: string[] = [];
    const direction = config.directions.find((d) => d.id === params.directionId);
    if (!direction) issues.push(`unknown directionId: ${params.directionId}`);
    else if (direction.solveForOutput !== params.solveForOutput) issues.push("solveForOutput does not match its own configured directionId");
    if (!params.solveForOutput && params.slope === 0) issues.push("slope must be nonzero when solving for the input");
    if (!Number.isFinite(buildView(params).expected)) issues.push("expected value is not finite");
    return issues;
  }

  return {
    familyId: config.familyId,
    generatorVersion: config.generatorVersion,
    supportedLessonCodes: config.supportedLessonCodes,
    requiredConcepts: config.requiredConcepts,
    initialStage: "answer",
    pedagogicalPurpose: config.pedagogicalPurpose,

    generateParams(rng, _context, difficulty) {
      for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
        const candidate = buildCandidate(rng, difficulty);
        if (validateParams(candidate).length === 0) return candidate;
      }
      throw new Error(`${config.familyId}: exhausted generation attempts without a valid instance`);
    },

    validateParams,

    referenceCheck(params, answerKey) {
      const view = buildView(params);
      const expr = params.solveForOutput ? `${view.slope}*${view.x}+${view.intercept}` : `(${view.y}-${view.intercept})/${view.slope}`;
      return verifyNumericExpressionValue(expr, answerKey.expected, Math.max(config.rounding.absoluteTolerance, 1e-9));
    },

    buildPromptDa: (params) => config.wording.buildPromptDa(buildView(params)),
    buildExplanationDa: (params) => config.wording.buildExplanationDa(buildView(params)),
    buildHintsDa: (params) => config.wording.buildHintsDa(buildView(params)),

    buildAnswerKey(params): DecimalField {
      const view = buildView(params);
      return {
        kind: "decimal",
        expected: round(view.expected, config.rounding.decimalPlaces),
        decimalPlaces: config.rounding.decimalPlaces,
        absoluteTolerance: config.rounding.absoluteTolerance,
      };
    },

    buildMisconceptionFeedbackDa: config.wording.buildMisconceptionFeedbackDa
      ? (params, studentValue) => {
          const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
          if (!Number.isFinite(num)) return undefined;
          return config.wording.buildMisconceptionFeedbackDa!(buildView(params), num);
        }
      : undefined,

    boundaryParams() {
      const range = config.domainRange;
      const bases = [...new Set([range.min, range.max, ...(config.extraBoundaryBase ?? [])])];
      return config.directions.flatMap((direction) =>
        bases.map((base) => ({
          directionId: direction.id,
          solveForOutput: direction.solveForOutput,
          slope: isFixed(config.slope) ? config.slope : config.slope.min,
          intercept: isFixed(config.intercept) ? config.intercept : config.intercept.min,
          base,
        })),
      );
    },

    // The config object is this family's whole source of truth — see
    // config-fingerprint.ts's own doc comment for why content-hash.ts's
    // generic probing/source-hashing alone can't see every config change
    // (notably inside `buildMisconceptionFeedbackDa`, whose wrapper above
    // has identical source text for every family this factory builds).
    contentFingerprintExtra: () => configContentFingerprint(config),
  };
}
