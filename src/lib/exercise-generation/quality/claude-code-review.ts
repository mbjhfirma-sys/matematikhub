import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { computeFamilyContentHash } from "../content-hash";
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

export const REVIEW_POLICY_VERSION = "claude-code-review-v1";

export const claudeCodeReviewFindingSchema = z.object({
  criterion: z.string().min(1),
  severity: z.enum(["blocking", "minor", "ok"]),
  note: z.string().min(1),
});

export const claudeCodeReviewReportSchema = z.object({
  schemaVersion: z.literal(1),
  familyId: z.string().min(1),
  generatorVersion: z.string().min(1),
  contentHash: z.string().min(1),
  reviewPolicyVersion: z.string().min(1),
  reviewedLessonCodes: z.array(z.string().min(1)).min(1),
  reviewedDifficultyLevels: z.array(z.string().min(1)).min(1),
  reviewer: z.object({ kind: z.literal("claude_code_session"), model: z.string().min(1) }),
  findings: z.array(claudeCodeReviewFindingSchema),
  verdict: z.enum(["approve", "needs_changes", "uncertain"]),
  summary: z.string().min(1),
  knownLimitations: z.array(z.string()),
  reviewedAt: z.string().min(1),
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
  | "policy_version_outdated";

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
