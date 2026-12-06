import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { PointAnswerKey } from "@/lib/math/point";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.graph-construct.v1 — HF-MAT-C-11-08 ("Grafen for
 * en eksponentiel funktion"). Shares `GeneratedPointPlacementExercise`'s
 * own drag/nudge interaction — the same widget `function-graph.
 * construct.v1` (HF-MAT-C-09-07/10-11) and `coordinate-system.
 * plot-point.v1` already use — but computes an EXPONENTIAL (not linear)
 * target point, including negative x (the manuscript's own explicit
 * point: the graph approaches the x-axis in one direction without ever
 * reaching it). `a` is restricted to a curated set of exact rationals
 * with small denominators so the target is always an exact, nudge-
 * reachable integer coordinate — `generateParams` retries (the same
 * bounded-retry discipline every family here uses) rather than ever
 * rounding a non-integer result.
 */

const MAX_GENERATION_ATTEMPTS = 40;

export type ExponentialGraphConstructParams = { b: number; a: number; targetX: number; targetY: number };

const CURATED_FACTORS = [2, 3, 0.5] as const;

function buildCandidate(rng: Rng): ExponentialGraphConstructParams {
  const b = randInt(rng, 1, 4);
  const a = pick(rng, CURATED_FACTORS);
  const targetX = randInt(rng, -3, 3);
  const targetY = b * Math.pow(a, targetX);
  return { b, a, targetX, targetY };
}

function validateParams(params: ExponentialGraphConstructParams): string[] {
  const issues: string[] = [];
  if (params.b <= 0 || !Number.isInteger(params.b)) issues.push("b must be a positive integer");
  if (!CURATED_FACTORS.some((f) => f === params.a)) issues.push("a must be one of the curated clean factors");
  if (!Number.isInteger(params.targetY)) issues.push("targetY must be an exact integer so the point-placement widget's nudge buttons can reach it");
  // The shared point-placement widget's board (`GeneratedPointPlacementExercise.tsx`)
  // clamps every drag/nudge move to its own fixed BOARD_BOUNDS=6, not 8 — a
  // real bug confirmed here (6 generation-reachable combinations, e.g.
  // b=4,a=2,targetX=1, land on targetY=8, asking the student to place a
  // point the widget cannot actually move to). Bound is 6, not 8.
  if (params.targetY <= 0 || params.targetY > 6) issues.push("targetY kept within the board's own small, positive viewBounds");
  if (Math.abs(params.targetX) > 3) issues.push("targetX kept within the board's own small viewBounds");
  return issues;
}

function formatFactorDa(a: number): string {
  return a.toString().replace(".", ",");
}

export const exponentialFunctionGraphConstructFamily: ExerciseFamilyDefinition<ExponentialGraphConstructParams, PointAnswerKey> = {
  familyId: "exponential-function.graph-construct.v1",
  generatorVersion: "exponential-function-graph-construct-v1",
  supportedLessonCodes: ["HF-MAT-C-11-08"],
  requiredConcepts: ["beregn-fra-forskrift-til-punkt-eksponentiel", "graf-naermer-sig-x-aksen-uden-at-ramme-den"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialGraphConstructParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.graph-construct.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Exponent must be `{}`-braced for the compute-engine LaTeX parser —
  // `^${params.targetX}` bare (and even `^(${params.targetX})`) fails to
  // parse for a negative targetX, and `^(...)` is actually invalid for
  // ANY exponent, negative or not (confirmed directly against the parser).
  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.b}*${params.a}^{${params.targetX}}`, answerKey.y, 1e-9);
  },

  buildPromptDa(params) {
    return `Funktionen f er givet ved f(x) = ${params.b}·${formatFactorDa(params.a)}^x. Beregn f(${params.targetX}), og placér derefter punktet (${params.targetX}, f(${params.targetX})) på grafen.`;
  },

  buildAnswerKey(params): PointAnswerKey {
    return { kind: "point", x: params.targetX, y: params.targetY, tolerance: 0.5 };
  },

  buildExplanationDa(params) {
    return `f(${params.targetX}) = ${params.b}·${formatFactorDa(params.a)}^${params.targetX} = ${params.targetY}. Punktet (${params.targetX}, ${params.targetY}) ligger derfor på grafen for f.`;
  },

  buildHintsDa(params) {
    return [
      `Indsæt x = ${params.targetX} i forskriften f(x) = ${params.b}·${formatFactorDa(params.a)}^x for at finde f(${params.targetX}).`,
      "Når du har beregnet f(x), er det den y-koordinat, punktet skal have — x-koordinaten er den værdi, du indsatte.",
    ];
  },

  // The same classic mistake function-graph.construct.v1 already guards
  // against: placing the point at (f(x), x) instead of (x, f(x)).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.targetX === params.targetY) return undefined;
    const match = String(studentValue)
      .trim()
      .match(/^(-?\d+(?:[.,]\d+)?)\s*,\s*(-?\d+(?:[.,]\d+)?)$/);
    if (!match) return undefined;
    const x = parseFloat(match[1].replace(",", "."));
    const y = parseFloat(match[2].replace(",", "."));
    if (Math.round(x) === params.targetY && Math.round(y) === params.targetX) {
      return `Det ligner, du har placeret punktet som (f(x), x) i stedet for (x, f(x)) — x-koordinaten skal være den værdi, du indsatte (${params.targetX}), og y-koordinaten skal være den beregnede funktionsværdi (${params.targetY}).`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { b: 2, a: 2, targetX: -1, targetY: 1 },
      { b: 1, a: 3, targetX: 1, targetY: 3 },
    ];
  },
};
