import { createRng } from "../rng";
import { getLessonContext } from "../lesson-contexts";
import { gradeSingleAnswerKey, type SingleAnswerSubmission } from "../grade-single-answer";
import type { ExerciseFamilyDefinition, DifficultyLevel } from "../types";

/** Every difficulty tier this gate must exercise (remaining-critical-
 * corrections directive §3: "verify every applicable supported lesson
 * context and difficulty level"). Passing a tier to a family that
 * ignores the parameter is a harmless no-op — types.ts's own contract —
 * so looping over all three unconditionally, for every family, is both
 * safe and the only way this gate can claim real coverage rather than
 * silently checking "standard" alone forever, even for the families
 * (today: basic-arithmetic.four-operations.v1) that actually branch on it. */
const DIFFICULTY_LEVELS: readonly DifficultyLevel[] = ["foundational", "standard", "challenge"];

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

/**
 * "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §2 — the
 * explicit distinction a plain boolean `hasIndependentReferenceCheck`
 * couldn't make: a family without a `referenceCheck` is either
 * genuinely unverified (a real gap — "incomplete") or genuinely has
 * nothing to verify (a documented, justified exemption — "exempt").
 * Collapsing those two into one `false` is exactly what let a family
 * slip through with `passed: true` and no independent mathematical
 * evidence at all; `familyApproval.ts`'s publication-eligibility check
 * treats only "verified" and "exempt" as eligible for automatic
 * approval, never "incomplete" — see `isPublicationEligible` below.
 */
export type MathVerificationStatus = "verified" | "exempt" | "incomplete";

export type MathVerificationResult = {
  familyId: string;
  generatorVersion: string;
  samplesChecked: number;
  passed: boolean;
  issues: MathVerificationIssue[];
  /**
   * Subscription-based QA directive §1/§3 — recorded honestly, not
   * implied: whether this family supplied a `referenceCheck` (a genuine
   * second oracle for mathematical correctness) that this run actually
   * exercised. `false` does NOT mean the family is wrong — it means this
   * gate, on its own, cannot prove the generator's own answer key is
   * correct, only that it's internally consistent and well-formed. A
   * reviewer (human or Claude Code) must weigh that honestly rather than
   * read `passed: true` as "mathematically proven." Kept alongside the
   * richer `mathVerificationStatus` below for backward compatibility with
   * existing callers/snapshots.
   */
  hasIndependentReferenceCheck: boolean;
  boundaryCasesChecked: number;
  mathVerificationStatus: MathVerificationStatus;
  /** Only set when `mathVerificationStatus === "exempt"` — the family's
   * own stated reason there is no computation to independently verify. */
  noIndependentCheckJustification?: string;
};

/** Automatic-publication eligibility per the math-verification status
 * alone (one input among several a publication tool must check — see
 * `family-approval.ts`'s own `isBlockedByHumanReview` for the other
 * half of that decision). "incomplete" is never eligible, regardless of
 * `passed` — a family that merely never contradicted itself is not the
 * same as one with genuine independent mathematical evidence. */
export function isMathVerificationPublicationEligible(result: Pick<MathVerificationResult, "passed" | "mathVerificationStatus">): boolean {
  return result.passed && result.mathVerificationStatus !== "incomplete";
}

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

/**
 * "COMPLETE EDUCATIONAL REVIEWS AND RESUME PRODUCT DEVELOPMENT" directive
 * review finding: `percentage-change.apply-factor.v1` leaked
 * "0,42000000000000004" (a floating-point rounding artifact from
 * `1 + percentSigned/100`) straight into a hint and an explanation.
 * `formatNumberDa` only swaps "." for "," — it never rounds (its own doc
 * comment says so) — so a caller that forgot to round first produces a
 * COMMA-separated raw float, which `RAW_DECIMAL_POINT_PATTERN` above
 * cannot catch (it only looks for a literal dot). Danish notation never
 * uses a comma for anything except the decimal separator (thousands use
 * a dot), so there is no legitimate-grouping ambiguity here the way
 * there is for the dot case above. The threshold is deliberately 8+, not
 * lower: `scientific-notation.convert.v1` legitimately shows up to ~7
 * decimal digits for a very small magnitude (e.g. "0,0000090" for
 * 9·10⁻⁶), and `interest-formula.find-rate.v1` legitimately shows a
 * deliberately-rounded 6-decimal intermediate (e.g. "0,912674") when
 * finding a rate via an n'th root — both real, caught by running this
 * check against all 79 families after adding it. A genuine IEEE754
 * double-precision artifact from `1 + p/100` always prints 15-17 total
 * significant digits (e.g. "1,1400000000000001"), comfortably past 8.
 */
const EXCESS_COMMA_DIGITS_PATTERN = /\d,\d{8,}\b/;

function textLeaksCheck(texts: Record<string, string>): string | null {
  for (const [field, value] of Object.entries(texts)) {
    if (LEAKED_TOKEN_PATTERN.test(value)) return `${field} leaks a raw "${value.match(LEAKED_TOKEN_PATTERN)![0]}" token: ${JSON.stringify(value)}`;
    if (RAW_DECIMAL_POINT_PATTERN.test(value))
      return `${field} contains a raw JS decimal point instead of a Danish decimal comma: ${JSON.stringify(value)}`;
    if (EXCESS_COMMA_DIGITS_PATTERN.test(value))
      return `${field} leaks an unrounded floating-point artifact (too many digits after the decimal comma): ${JSON.stringify(value)}`;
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

/**
 * Independent-audit correction (2026-12-12): this gate used to only ever
 * confirm a WRONG submission is rejected (`perturbedWrongSubmission`
 * above) — it never confirmed the actual, exact `buildAnswerKey` output
 * is itself accepted as correct. That is a real, structurally different
 * blind spot: a family whose `buildExplanationDa` shows one rounding of
 * a value while `buildAnswerKey`/the grading `decimalPlaces`/
 * `absoluteTolerance` disagree with it (or any other answer-key-shape
 * mismatch between what a family claims is correct and what the shared
 * grader actually accepts) would sail through `passed: true` forever,
 * because nothing ever tried submitting the real answer. A dedicated,
 * repository-wide self-grading audit (7,531 samples across all 197
 * registered families, every answer kind this function covers) found
 * zero such failures as of this fix — recorded here as the reason the
 * check exists, not as a currently-open defect — but the gate is now
 * permanent, not a one-off script, so a future regression is caught the
 * moment it's introduced rather than requiring another manual audit.
 *
 * Mimics how a real student actually types an answer (Danish decimal
 * comma for `decimal`, plain "x,y" for `point`, "n/d" for
 * `exact-fraction`), not the raw internal representation, so this is a
 * genuine end-to-end check of the same path a real submission goes
 * through. "ordered_list"/"unordered_set" (nested `AnswerField` items,
 * no single-string submission shape) and "rubric" (never auto-graded by
 * design) are the same documented exemption `perturbedWrongSubmission`
 * already carries — skipped, not guessed.
 */
function deriveCorrectSubmission(answerKey: unknown): SingleAnswerSubmission | null {
  if (typeof answerKey !== "object" || answerKey === null) return null;
  const kind = (answerKey as { kind?: unknown }).kind;
  if (kind === "rational") {
    const k = answerKey as { numerator: number; denominator: number };
    return `${k.numerator}/${k.denominator}`;
  }
  if (kind === "decimal") {
    const k = answerKey as { expected: number };
    return String(k.expected).replace(".", ",");
  }
  if (kind === "expression") {
    return (answerKey as { expected: string }).expected;
  }
  if (kind === "equation") {
    const k = answerKey as { lhs: string; rhs: string };
    return `${k.lhs}=${k.rhs}`;
  }
  if (kind === "categorical") {
    const accepted = (answerKey as { accepted: string[] }).accepted;
    return accepted.length > 0 ? accepted[0] : null;
  }
  if (kind === "exact-fraction") {
    const k = answerKey as { numerator: number; denominator: number };
    return `${k.numerator}/${k.denominator}`;
  }
  if (kind === "label-set") {
    return (answerKey as { accepted: string[] }).accepted;
  }
  if (kind === "point") {
    const k = answerKey as { x: number; y: number };
    return `${k.x},${k.y}`;
  }
  return null;
}

/** One instance's worth of checks, shared between randomly/boundary-
 * generated params — mutates `issues` in place and returns nothing,
 * since every check after a failure is still worth attempting (a family
 * can have more than one independent problem). */
function checkOneInstance(family: ExerciseFamilyDefinition<unknown, unknown>, label: string, params: unknown, issues: MathVerificationIssue[]): void {
  const paramIssues = family.validateParams(params);
  if (paramIssues.length > 0) {
    issues.push({ seed: label, stage: "validateParams", detail: paramIssues.join("; ") });
    return;
  }

  let promptDa: string, explanationDa: string, hintsDa: string[], answerKey: unknown;
  try {
    promptDa = family.buildPromptDa(params);
    explanationDa = family.buildExplanationDa(params);
    hintsDa = family.buildHintsDa(params);
    answerKey = family.buildAnswerKey(params);
  } catch (err) {
    issues.push({ seed: label, stage: "buildContent", detail: err instanceof Error ? err.message : String(err) });
    return;
  }

  const leak = textLeaksCheck({
    promptDa,
    explanationDa,
    ...Object.fromEntries(hintsDa.map((h, i) => [`hintsDa[${i}]`, h])),
  });
  if (leak) {
    issues.push({ seed: label, stage: "textQuality", detail: leak });
    return;
  }
  if (hintsDa.length === 0) {
    issues.push({ seed: label, stage: "textQuality", detail: "hintsDa is empty — every family must offer at least one hint" });
    return;
  }

  const wrongSubmission = perturbedWrongSubmission(answerKey);
  if (wrongSubmission !== null) {
    try {
      const outcome = gradeSingleAnswerKey(answerKey, wrongSubmission);
      if (outcome.correct) {
        issues.push({
          seed: label,
          stage: "graderSoundness",
          detail: `grader accepted a deliberately wrong submission (${JSON.stringify(wrongSubmission)}) as correct — tolerance or comparison is too loose`,
        });
      }
    } catch (err) {
      issues.push({ seed: label, stage: "graderSoundness", detail: `grading threw on a malformed submission instead of returning incorrect: ${err instanceof Error ? err.message : String(err)}` });
    }
  }

  const correctSubmission = deriveCorrectSubmission(answerKey);
  if (correctSubmission !== null) {
    try {
      const outcome = gradeSingleAnswerKey(answerKey, correctSubmission);
      if (!outcome.correct) {
        issues.push({
          seed: label,
          stage: "graderSoundness",
          detail: `grader rejected the family's own correct answer, submitted as a real student would type it (${JSON.stringify(correctSubmission)}) against answer key ${JSON.stringify(answerKey)} — reason: ${outcome.reason ?? "none given"}`,
        });
      }
    } catch (err) {
      issues.push({ seed: label, stage: "graderSoundness", detail: `grading threw on the family's own correct answer: ${err instanceof Error ? err.message : String(err)}` });
    }
  }

  // The one check in this gate that is a genuine second oracle, not a
  // structural/self-consistency check — see types.ts's own documentation
  // on ExerciseFamilyDefinition.referenceCheck.
  if (family.referenceCheck) {
    try {
      const result = family.referenceCheck(params, answerKey);
      if (!result.ok) {
        issues.push({ seed: label, stage: "independentVerification", detail: result.detail ?? "independent reference check failed" });
      }
    } catch (err) {
      issues.push({ seed: label, stage: "independentVerification", detail: `reference check threw: ${err instanceof Error ? err.message : String(err)}` });
    }
  }
}

export function verifyFamilyMathematics(
  family: ExerciseFamilyDefinition<unknown, unknown>,
): MathVerificationResult {
  const issues: MathVerificationIssue[] = [];
  // "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §3: "verify
  // every applicable supported lesson context" — every entry in
  // `supportedLessonCodes`, not just the first. Most families support
  // exactly one, so this is a no-op for them; for the handful that
  // support several (e.g. function-values.evaluate.v1's §09-05/§09-10),
  // this is real, previously-missing coverage of a context this gate
  // silently never exercised.
  const lessonCodes = family.supportedLessonCodes;
  const seeds = sampleSeeds(family.familyId, family.generatorVersion);
  let samplesChecked = 0;

  for (const lessonCode of lessonCodes) {
    const context = getLessonContext(lessonCode);
    for (const difficulty of DIFFICULTY_LEVELS) {
      for (const seed of seeds) {
        const label = `${seed}:${lessonCode}:${difficulty}`;
        samplesChecked++;
        const rng = createRng(label);
        let params: unknown;
        try {
          params = family.generateParams(rng, context, difficulty);
        } catch (err) {
          issues.push({ seed: label, stage: "generateParams", detail: err instanceof Error ? err.message : String(err) });
          continue;
        }
        checkOneInstance(family, label, params, issues);
      }
    }
  }

  const boundaryCases = family.boundaryParams?.() ?? [];
  boundaryCases.forEach((params, i) => checkOneInstance(family, `${family.familyId}:${family.generatorVersion}:deliberate-boundary-${i}`, params, issues));
  samplesChecked += boundaryCases.length;

  const mathVerificationStatus: MathVerificationStatus = family.referenceCheck ? "verified" : family.noIndependentCheckNeeded ? "exempt" : "incomplete";

  return {
    familyId: family.familyId,
    generatorVersion: family.generatorVersion,
    samplesChecked,
    passed: issues.length === 0,
    issues,
    hasIndependentReferenceCheck: !!family.referenceCheck,
    boundaryCasesChecked: boundaryCases.length,
    mathVerificationStatus,
    ...(mathVerificationStatus === "exempt" ? { noIndependentCheckJustification: family.noIndependentCheckNeeded } : {}),
  };
}
