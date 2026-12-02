import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { computeFamilyContentHash } from "../content-hash";
import { verifyFamilyMathematics, isMathVerificationPublicationEligible } from "./math-verification";
import type { ExerciseFamilyDefinition } from "../types";

/**
 * Provider-independent educational review — subscription-based QA
 * directive §1/§3. A Claude Code development-session review produces
 * exactly the same kind of structured evidence the Anthropic-API
 * reviewer (ai-review.ts) already does, through a DIFFERENT channel
 * that costs the Claude Code subscription allowance, never a separately
 * billed API call: the reviewer (this session, or a dispatched
 * subagent) reads the real manuscript/lesson-context/generated examples
 * directly and WRITES this report as a plain file — no network request
 * to api.anthropic.com involved.
 *
 * Deliberately a repository-local FILE (§3's own "store review evidence
 * in an appropriate repository-local location"), not only a database
 * row: a git-tracked file survives across sessions on its own, which is
 * exactly what makes it a real checkpoint (§5's "preserve checkpoints
 * so work can resume without repeating completed reviews") — a fresh
 * session can see what's already been reviewed without touching the
 * database at all.
 *
 * §2's "the reviewer should not modify its own approval evidence or
 * directly publish content" is enforced structurally, not by trust:
 * writing this file is pure data — it does not, by itself, touch
 * `exercise_family_approvals`. Only `apply-claude-code-reviews.ts`
 * (a separate tool, run separately from the review-writing step) can
 * turn a report into a real approval decision, and even then only
 * after independently re-verifying the parts that must never be taken
 * on the reviewer's word: the content hash (is this report about the
 * CURRENT code, not a stale version?) and the mathematical correctness
 * (re-run fresh, never read from the report — see math-verification.ts,
 * the one unconditional authority both review paths defer to).
 */

/**
 * Bumped from "claude-code-review-v1" (remaining-critical-corrections
 * directive §4): the schema now demands meaningful evidence, not just
 * non-empty strings — a minimum review checklist, an explicit account of
 * what math-verification evidence was actually looked at, and internal
 * consistency between verdict and findings. Every report written under
 * v1 is now rejected as `policy_version_outdated` by `loadReviewReport`,
 * which is the deliberate, honest mechanism forcing a full re-review
 * under the stricter bar (directive §6) rather than grandfathering old
 * reports in under a bar they were never actually held to.
 */
export const REVIEW_POLICY_VERSION = "claude-code-review-v2";

/** Every report must cover at least these criteria — a reviewer cannot
 * skip a whole category by simply not mentioning it. "generel pædagogisk
 * værdi" is encouraged but not required: it's a catch-all a reviewer adds
 * when something genuinely doesn't fit the other four, not a box every
 * family necessarily has something to say about. */
export const REQUIRED_REVIEW_CRITERIA = ["manuskript-sammenhæng", "dansk sprogkvalitet", "notation", "hint-kvalitet"] as const;

export const claudeCodeReviewFindingSchema = z.object({
  criterion: z.string().min(1),
  severity: z.enum(["blocking", "minor", "ok"]),
  note: z.string().min(1),
  /**
   * Default (omitted) means "open" — a real, unresolved problem. A
   * "blocking" finding may ONLY coexist with an "approve" verdict when
   * explicitly marked "fixed_during_review": the review process itself
   * (this session or a dispatched subagent) found AND corrected the
   * defect in the source before finishing, and the recorded contentHash
   * is of the CORRECTED code — never a way to approve past a known,
   * still-present blocking problem.
   */
  status: z.enum(["open", "fixed_during_review"]).optional(),
});

/** What math-verification.ts concluded, as the reviewer actually saw it
 * — not trusted blindly (loadReviewReport recomputes fresh and compares),
 * but required so a stale report can be DETECTED instead of silently
 * assumed current. */
export const mathVerificationSnapshotSchema = z.object({
  passed: z.boolean(),
  samplesChecked: z.number().int().nonnegative(),
  hasIndependentReferenceCheck: z.boolean(),
  boundaryCasesChecked: z.number().int().nonnegative(),
  /**
   * "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §2 —
   * distinguishes a genuine gap ("incomplete") from a documented,
   * justified exemption ("exempt") instead of collapsing both into
   * `hasIndependentReferenceCheck: false`. See `math-verification.ts`'s
   * `MathVerificationStatus`.
   */
  mathVerificationStatus: z.enum(["verified", "exempt", "incomplete"]),
});

export const claudeCodeReviewReportSchema = z
  .object({
    schemaVersion: z.literal(1),
    familyId: z.string().min(1),
    generatorVersion: z.string().min(1),
    contentHash: z.string().min(1),
    reviewPolicyVersion: z.string().min(1),
    reviewedLessonCodes: z.array(z.string().min(1)).min(1),
    reviewedDifficultyLevels: z.array(z.enum(["foundational", "standard", "challenge"])).min(1),
    reviewer: z.object({ kind: z.literal("claude_code_session"), model: z.string().min(1) }),
    findings: z.array(claudeCodeReviewFindingSchema),
    mathVerificationSnapshot: mathVerificationSnapshotSchema,
    verdict: z.enum(["approve", "needs_changes", "uncertain"]),
    summary: z.string().min(1),
    knownLimitations: z.array(z.string()),
    reviewedAt: z.string().min(1),
  })
  .superRefine((report, ctx) => {
    const unresolvedBlocking = report.findings.filter((f) => f.severity === "blocking" && f.status !== "fixed_during_review");
    if (report.verdict === "approve" && unresolvedBlocking.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `verdict is "approve" but ${unresolvedBlocking.length} blocking finding(s) are not marked "fixed_during_review": ${unresolvedBlocking.map((f) => f.criterion).join(", ")}`,
        path: ["findings"],
      });
    }
    const coveredCriteria = new Set(report.findings.map((f) => f.criterion));
    const missing = REQUIRED_REVIEW_CRITERIA.filter((c) => !coveredCriteria.has(c));
    if (missing.length > 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `missing required review criteria: ${missing.join(", ")}`, path: ["findings"] });
    }
    if (!report.mathVerificationSnapshot.passed && report.verdict === "approve") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `verdict is "approve" but the reviewer's own recorded math-verification snapshot says passed: false`,
        path: ["mathVerificationSnapshot"],
      });
    }
    // Directive §2: "require sufficient independent mathematical evidence
    // for automatic publication... a family without a referenceCheck can
    // still return passed:true and receive automatic approval" is exactly
    // the gap this closes — "incomplete" (no referenceCheck AND no stated
    // exemption) can never coexist with an "approve" verdict, regardless
    // of how clean every other check came back.
    if (!isMathVerificationPublicationEligible(report.mathVerificationSnapshot) && report.verdict === "approve") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `verdict is "approve" but mathVerificationStatus is "${report.mathVerificationSnapshot.mathVerificationStatus}" — independent mathematical evidence is required (a referenceCheck, or a documented exemption) before automatic publication`,
        path: ["mathVerificationSnapshot"],
      });
    }
    const reviewedAtMs = Date.parse(report.reviewedAt);
    if (Number.isNaN(reviewedAtMs)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `reviewedAt is not a valid timestamp: "${report.reviewedAt}"`, path: ["reviewedAt"] });
    } else {
      const now = Date.now();
      const EARLIEST_PLAUSIBLE = Date.parse("2025-01-01T00:00:00.000Z");
      const FUTURE_SKEW_MS = 5 * 60 * 1000; // clock skew between this session and the system clock, not a real review timestamp
      if (reviewedAtMs < EARLIEST_PLAUSIBLE || reviewedAtMs > now + FUTURE_SKEW_MS) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `reviewedAt "${report.reviewedAt}" is not plausible (before this system existed, or in the future)`, path: ["reviewedAt"] });
      }
    }
  });

export type ClaudeCodeReviewReport = z.infer<typeof claudeCodeReviewReportSchema>;

export const REVIEW_REPORTS_DIR = join(process.cwd(), "docs/mathhub-master-prompt/claude-code-reviews");

export function reportPathFor(familyId: string): string {
  // familyId is always a dotted lowercase identifier like
  // "triangle-task.sin.right-triangle.v1" — safe to use directly as a
  // filename (no path-separator or traversal characters ever appear in
  // a registered family id; registerFamily's own id space is a fixed,
  // code-defined set, never user input).
  return join(REVIEW_REPORTS_DIR, `${familyId}.json`);
}

export type ReportRejectionReason =
  | "missing"
  | "malformed"
  | "family_id_mismatch"
  | "generator_version_mismatch"
  | "content_hash_stale"
  | "policy_version_outdated"
  | "lesson_code_not_supported"
  | "lesson_code_coverage_incomplete"
  | "difficulty_coverage_incomplete"
  | "math_verification_stale";

export type ReportLoadResult =
  | { ok: true; report: ClaudeCodeReviewReport }
  | { ok: false; reason: ReportRejectionReason; detail: string };

/**
 * The ONLY place that decides whether an imported report is trustworthy
 * enough to act on (§3's own "do not treat arbitrary imported JSON as
 * trusted approval evidence"). Never throws — a missing, malformed, or
 * stale report is exactly as actionable as "no report at all," not a
 * crash.
 */
export function loadReviewReport(family: ExerciseFamilyDefinition<unknown, unknown>): ReportLoadResult {
  const path = reportPathFor(family.familyId);
  if (!existsSync(path)) return { ok: false, reason: "missing", detail: `no report file at ${path}` };

  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, "utf-8"));
  } catch (err) {
    return { ok: false, reason: "malformed", detail: `invalid JSON: ${err instanceof Error ? err.message : String(err)}` };
  }

  const parsed = claudeCodeReviewReportSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, reason: "malformed", detail: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  }
  const report = parsed.data;

  if (report.familyId !== family.familyId) {
    return { ok: false, reason: "family_id_mismatch", detail: `report is for "${report.familyId}", file is named for "${family.familyId}"` };
  }
  if (report.generatorVersion !== family.generatorVersion) {
    return {
      ok: false,
      reason: "generator_version_mismatch",
      detail: `report reviewed "${report.generatorVersion}", currently registered is "${family.generatorVersion}"`,
    };
  }
  const currentHash = computeFamilyContentHash(family);
  if (report.contentHash !== currentHash) {
    return { ok: false, reason: "content_hash_stale", detail: `report's content hash no longer matches the family's current code — it was reviewed before a since-made change` };
  }
  if (report.reviewPolicyVersion !== REVIEW_POLICY_VERSION) {
    return { ok: false, reason: "policy_version_outdated", detail: `report used policy "${report.reviewPolicyVersion}", current policy is "${REVIEW_POLICY_VERSION}"` };
  }

  const unsupported = report.reviewedLessonCodes.filter((code) => !family.supportedLessonCodes.includes(code));
  if (unsupported.length > 0) {
    return {
      ok: false,
      reason: "lesson_code_not_supported",
      detail: `report claims to have reviewed lesson code(s) this family doesn't support: ${unsupported.join(", ")} (family supports: ${family.supportedLessonCodes.join(", ")})`,
    };
  }
  // "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §3: "check
  // that educational review reports cover the required contexts and
  // difficulty levels" — a subset check alone (above) only caught a
  // report claiming MORE than the family supports; this catches the
  // opposite, equally real gap: a report that only ever looked at ONE of
  // a multi-lesson-code family's contexts (e.g. function-values.
  // evaluate.v1's §09-05/§09-10), or skipped a difficulty tier entirely.
  const missingLessonCodes = family.supportedLessonCodes.filter((code) => !report.reviewedLessonCodes.includes(code));
  if (missingLessonCodes.length > 0) {
    return {
      ok: false,
      reason: "lesson_code_coverage_incomplete",
      detail: `report never reviewed lesson code(s) this family supports: ${missingLessonCodes.join(", ")}`,
    };
  }
  const ALL_DIFFICULTY_LEVELS = ["foundational", "standard", "challenge"] as const;
  const missingDifficulties = ALL_DIFFICULTY_LEVELS.filter((d) => !report.reviewedDifficultyLevels.includes(d));
  if (missingDifficulties.length > 0) {
    return {
      ok: false,
      reason: "difficulty_coverage_incomplete",
      detail: `report never reviewed difficulty level(s): ${missingDifficulties.join(", ")}`,
    };
  }

  // Remaining-critical-corrections directive §4's "reject... incomplete
  // or stale mathematical verification evidence": a report's own
  // embedded snapshot of what math-verification.ts found must match a
  // FRESH run exactly. `contentHash` alone only proves the FAMILY's code
  // hasn't changed — it says nothing about math-verification.ts's own
  // logic changing underneath an otherwise-unchanged family (exactly
  // what happened this session: the gate itself got strictly stronger).
  const freshMath = verifyFamilyMathematics(family);
  const snapshot = report.mathVerificationSnapshot;
  const freshSnapshotForComparison = {
    passed: freshMath.passed,
    samplesChecked: freshMath.samplesChecked,
    hasIndependentReferenceCheck: freshMath.hasIndependentReferenceCheck,
    boundaryCasesChecked: freshMath.boundaryCasesChecked,
    mathVerificationStatus: freshMath.mathVerificationStatus,
  };
  const staleMath =
    snapshot.passed !== freshSnapshotForComparison.passed ||
    snapshot.samplesChecked !== freshSnapshotForComparison.samplesChecked ||
    snapshot.hasIndependentReferenceCheck !== freshSnapshotForComparison.hasIndependentReferenceCheck ||
    snapshot.boundaryCasesChecked !== freshSnapshotForComparison.boundaryCasesChecked ||
    snapshot.mathVerificationStatus !== freshSnapshotForComparison.mathVerificationStatus;
  if (staleMath) {
    return {
      ok: false,
      reason: "math_verification_stale",
      detail: `report's recorded math-verification snapshot (${JSON.stringify(snapshot)}) no longer matches a fresh run (${JSON.stringify(freshSnapshotForComparison)})`,
    };
  }

  return { ok: true, report };
}

/** Every familyId with a report file on disk, regardless of validity —
 * the orchestrator's own job is to decide validity per-family via
 * `loadReviewReport`, not this listing. */
export function listReviewedFamilyIds(): string[] {
  if (!existsSync(REVIEW_REPORTS_DIR)) return [];
  return readdirSync(REVIEW_REPORTS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -".json".length));
}
