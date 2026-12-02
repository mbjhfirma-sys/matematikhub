import { createRng } from "../rng";
import { getLessonContext } from "../lesson-contexts";
import { gradeSingleAnswerKey, type SingleAnswerSubmission } from "../grade-single-answer";
import type { ExerciseFamilyDefinition } from "../types";

/**
 * Deterministic, non-AI mathematical/structural verification gate
 * (autonomous QA directive §2: "use deterministic mathematical
 * verification as the authority for mathematical correctness... do not
 * rely exclusively on the generator's own answer key or an AI model's
 * judgment"). This is the authority the AI educational review (ai-
 * review.ts) explicitly defers to for correctness — it never re-checks
 * what this module already settled.
 *
 * What this can and cannot prove, stated honestly rather than implied:
 * it CANNOT independently re-derive "is 7 the right answer to this
 * algebra problem" in general (no second oracle exists for most
 * families). What it CAN and does catch, across many random seeds plus a
 * handful of fixed boundary seeds:
 *   - generateParams/buildPromptDa/buildExplanationDa/buildHintsDa/
 *     buildAnswerKey throwing or hanging on some input.
 *   - validateParams (a family's OWN independent re-check of its params,
 *     written separately from generateParams) ever rejecting what
 *     generateParams produced — the exact contract types.ts documents
 *     ("must never return a silently-invalid instance") and this is the
 *     regression shield for.
 *   - Danish text leaking a raw "undefined"/"NaN"/"Infinity" token — the
 *     tell-tale sign of a formatting bug reaching the student.
 *   - a grader that accepts an obviously wrong answer as correct (an
 *     always-true comparison, an infinite tolerance) — probed with a
 *     deliberately perturbed value next to the real answer key.
 */

export type MathVerificationIssue = { seed: string; stage: string; detail: string };

export type MathVerificationResult = {
  familyId: string;
  generatorVersion: string;
  samplesChecked: number;
  passed: boolean;
  issues: MathVerificationIssue[];
};

const RANDOM_SAMPLE_COUNT = 24;
const FIXED_BOUNDARY_SEEDS = ["boundary-1", "boundary-2", "boundary-3"] as const;

function sampleSeeds(familyId: string, generatorVersion: string): string[] {
  const random = Array.from({ length: RANDOM_SAMPLE_COUNT }, (_, i) => `${familyId}:${generatorVersion}:auto-qa-random-${i}`);
  const fixed = FIXED_BOUNDARY_SEEDS.map((s) => `${familyId}:${generatorVersion}:auto-qa-${s}`);
  return [...fixed, ...random];
}

/** Leaking a raw JS stringification of a bad number into Danish text is
 * always a bug, never legitimate content — safe to flag unconditionally. */
const LEAKED_TOKEN_PATTERN = /\b(undefined|NaN|Infinity)\b/;

/**
 * Danish notation uses a comma for decimals and a dot for thousands
 * grouping — the OPPOSITE of JS's own default number stringification.
 * explainTriangleTask rendered "0.643"/"23.3 cm." this way (caught only
 * by the AI educational review, not this deterministic gate, earlier
 * this session) — this turns that one-off catch into a standing
 * regression guard. Danish thousands grouping is always EXACTLY 3
 * digits per group (e.g. "12.345", "1.234.567"); 1-2 digits or 4+ digits
 * after a dot is never that, so it's a safe, low-false-positive signal
 * for "this is JS's raw decimal point (toFixed(2), toFixed(6), a bare
 * float), not Danish notation." A genuine 3-digit case (toFixed(3)) is
 * the one ambiguous gap this can't distinguish from real grouping —
 * accepted as a boundary this check doesn't cover, not a reason to widen
 * it further and start flagging real thousands amounts.
 */
const RAW_DECIMAL_POINT_PATTERN = /\d\.(\d{1,2}|\d{4,})\b/;

function textLeaksCheck(texts: Record<string, string>): string | null {
  for (const [field, value] of Object.entries(texts)) {
    if (LEAKED_TOKEN_PATTERN.test(value)) return `${field} leaks a raw "${value.match(LEAKED_TOKEN_PATTERN)![0]}" token: ${JSON.stringify(value)}`;
    if (RAW_DECIMAL_POINT_PATTERN.test(value))
      return `${field} contains a raw JS decimal point instead of a Danish decimal comma: ${JSON.stringify(value)}`;
    if (value.trim().length === 0) return `${field} is empty`;
  }
  return null;
}

/**
 * Perturbs a submission that should no longer match the answer key, to
 * confirm the grader can actually say "wrong" — not every answer-key
 * shape has an obvious perturbation (structural kinds like triangle_task
 * manage their own multi-step grading outside gradeSingleAnswerKey
 * entirely, so this only applies where buildAnswerKey plugs into the
 * single-answer dispatcher).
 */
function perturbedWrongSubmission(answerKey: unknown): SingleAnswerSubmission | null {
  if (typeof answerKey !== "object" || answerKey === null) return null;
  const kind = (answerKey as { kind?: unknown }).kind;
  if (kind === "rational") {
    const k = answerKey as { numerator: number; denominator: number };
    return String(k.numerator + k.denominator + 1000);
  }
  if (kind === "decimal") {
    const k = answerKey as { expected: number };
    return String(k.expected + 10007);
  }
  if (kind === "expression" || kind === "equation") {
    return "0_definitely_not_the_answer_0";
  }
  if (kind === "categorical") {
    return "definitely-not-an-accepted-value";
  }
  if (kind === "exact-fraction") {
    return "999/7";
  }
  if (kind === "point") {
    return "(999999, -999999)";
  }
  // "label-set", "ordered_list", "unordered_set", "rubric" (never auto-
  // graded correct by design) and anything else: no generic perturbation
  // exists, skip rather than guess.
  return null;
}

export function verifyFamilyMathematics(
  family: ExerciseFamilyDefinition<unknown, unknown>,
): MathVerificationResult {
  const issues: MathVerificationIssue[] = [];
  const context = getLessonContext(family.supportedLessonCodes[0]);
  const seeds = sampleSeeds(family.familyId, family.generatorVersion);

  for (const seed of seeds) {
    const rng = createRng(seed);
    let params: unknown;
    try {
      params = family.generateParams(rng, context);
    } catch (err) {
      issues.push({ seed, stage: "generateParams", detail: err instanceof Error ? err.message : String(err) });
      continue;
    }

    const paramIssues = family.validateParams(params);
    if (paramIssues.length > 0) {
      issues.push({ seed, stage: "validateParams", detail: paramIssues.join("; ") });
      continue;
    }

    let promptDa: string, explanationDa: string, hintsDa: string[], answerKey: unknown;
    try {
      promptDa = family.buildPromptDa(params);
      explanationDa = family.buildExplanationDa(params);
      hintsDa = family.buildHintsDa(params);
      answerKey = family.buildAnswerKey(params);
    } catch (err) {
      issues.push({ seed, stage: "buildContent", detail: err instanceof Error ? err.message : String(err) });
      continue;
    }

    const leak = textLeaksCheck({
      promptDa,
      explanationDa,
      ...Object.fromEntries(hintsDa.map((h, i) => [`hintsDa[${i}]`, h])),
    });
    if (leak) {
      issues.push({ seed, stage: "textQuality", detail: leak });
      continue;
    }
    if (hintsDa.length === 0) {
      issues.push({ seed, stage: "textQuality", detail: "hintsDa is empty — every family must offer at least one hint" });
      continue;
    }

    const wrongSubmission = perturbedWrongSubmission(answerKey);
    if (wrongSubmission !== null) {
      try {
        const outcome = gradeSingleAnswerKey(answerKey, wrongSubmission);
        if (outcome.correct) {
          issues.push({
            seed,
            stage: "graderSoundness",
            detail: `grader accepted a deliberately wrong submission (${JSON.stringify(wrongSubmission)}) as correct — tolerance or comparison is too loose`,
          });
        }
      } catch (err) {
        issues.push({ seed, stage: "graderSoundness", detail: `grading threw on a malformed submission instead of returning incorrect: ${err instanceof Error ? err.message : String(err)}` });
      }
    }
  }

  return {
    familyId: family.familyId,
    generatorVersion: family.generatorVersion,
    samplesChecked: seeds.length,
    passed: issues.length === 0,
    issues,
  };
}
