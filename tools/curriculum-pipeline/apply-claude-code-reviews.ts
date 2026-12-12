/**
 * The "publish" half of the Claude Code review workflow — deliberately a
 * SEPARATE tool from the reviewing step (writing a report file, done by
 * hand or by a dispatched subagent). Subscription-based QA directive §2's
 * "the reviewer should not modify its own approval evidence or directly
 * publish content" is enforced structurally here, not by instruction
 * alone: this script never trusts a report's own claims about
 * mathematical correctness (verifyFamilyMathematics is re-run fresh,
 * every time, for every family) or about its own validity (loadReviewReport
 * independently checks the content hash against the family's CURRENT
 * code before accepting anything).
 *
 * Remaining-critical-corrections directive §5 additions: a report can
 * never silently override an explicit human rejection/needs-changes
 * decision; re-applying an already-applied, unchanged report is a no-op
 * rather than a redundant audit-log row; the target database is printed,
 * never assumed; `--dry-run` previews the outcome without writing.
 *
 * "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §3 addition: a
 * non-dry-run invocation now REFUSES to write at all unless
 * `--confirm-db=<exact hostname>` exactly matches the live `DATABASE_URL`
 * — printing the hostname alone (the prior safeguard) did nothing to stop
 * an unattended run against the wrong database, and a fragment match
 * ("COMPLETE EDUCATIONAL REVIEWS..." directive) was too easy to satisfy
 * by accident.
 *
 * 2026-12-12 independent-audit correction: `--record-ids=<path>` writes a
 * JSON manifest of exactly the rows this run inserted (familyId + the
 * real DB row id, from `recordAutomatedQaDecision`'s own `.returning()`)
 * — a precise, race-free rollback target for a mass re-approval, instead
 * of reconstructing "which rows are new" from a timestamp window alone.
 *
 * Usage:
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/apply-claude-code-reviews.ts --confirm-db=<hostname> [--dry-run] [--override-human-review] [--record-ids=<path>] [familyId ...]
 *   (no familyId arguments: processes every family with a report file on disk; --dry-run never needs --confirm-db)
 */
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";
import { getFamily, hasFamily } from "../../src/lib/exercise-generation/registry";
import { recordAutomatedQaDecision, getLatestFamilyApprovalRecord, isBlockedByHumanReview } from "../../src/lib/exercise-generation/family-approval";
import { verifyFamilyMathematics } from "../../src/lib/exercise-generation/quality/math-verification";
import { computeFamilyContentHash } from "../../src/lib/exercise-generation/content-hash";
import { loadReviewReport, listReviewedFamilyIds } from "../../src/lib/exercise-generation/quality/claude-code-review";
import { maskedDatabaseTarget, requireExplicitDatabaseConfirmation } from "./db-target-guard";

type ProcessOptions = { dryRun: boolean; overrideHumanReview: boolean };

async function processFamily(familyId: string, options: ProcessOptions) {
  if (!hasFamily(familyId)) return { familyId, outcome: "error" as const, reason: "family not registered" };
  const family = getFamily(familyId);

  const loaded = loadReviewReport(family);
  if (!loaded.ok) return { familyId, outcome: "rejected" as const, reason: `${loaded.reason}: ${loaded.detail}` };
  const { report } = loaded;

  if (!options.overrideHumanReview) {
    const blocking = await isBlockedByHumanReview(familyId, family.generatorVersion);
    if (blocking) {
      return {
        familyId,
        outcome: "blocked_by_human" as const,
        reason: `a human reviewer (${blocking.reviewer}) recorded "${blocking.decision}" on ${blocking.decidedAt.toISOString()} — re-run with --override-human-review to explicitly override`,
      };
    }
  }

  // The one unconditional authority — re-run fresh, never read from the
  // report, exactly like the Anthropic-API path (auto-approve-families.ts).
  const mathResult = verifyFamilyMathematics(family);
  const approved = mathResult.passed && report.verdict === "approve";
  const decision = approved ? ("approved" as const) : ("needs_changes" as const);
  const notes = !mathResult.passed
    ? `Deterministic math verification found ${mathResult.issues.length} issue(s) — the Claude Code review's own verdict ("${report.verdict}") was not consulted, since the math gate is authoritative and failed first.`
    : report.summary;

  // Idempotency (directive §5): re-applying the same valid report a
  // second time with nothing changed must not spam a fresh audit row —
  // it must simply confirm the state that's already there.
  const current = await getLatestFamilyApprovalRecord(familyId, family.generatorVersion);
  const contentHash = computeFamilyContentHash(family);
  if (current?.approvalSource === "claude_code_review" && current.decision === decision && current.contentHash === contentHash) {
    return { familyId, outcome: "unchanged" as const, reason: `already ${decision} from this exact report, no change` };
  }

  if (options.dryRun) {
    return { familyId, outcome: approved ? ("would_approve" as const) : ("would_flag" as const), reason: mathResult.passed ? `claude_code_review_${report.verdict}` : "math_verification_failed" };
  }

  const { id } = await recordAutomatedQaDecision(familyId, family.generatorVersion, {
    decision,
    source: "claude_code_review",
    mathVerification: mathResult,
    aiReviewFindings: report,
    aiModel: report.reviewer.model,
    notes,
  });
  return { familyId, outcome: decision === "approved" ? ("approved" as const) : ("needs_changes" as const), reason: mathResult.passed ? `claude_code_review_${report.verdict}` : "math_verification_failed", insertedId: id };
}

async function main() {
  const args = process.argv.slice(2);
  const options: ProcessOptions = { dryRun: args.includes("--dry-run"), overrideHumanReview: args.includes("--override-human-review") };
  const requested = args.filter((a) => !a.startsWith("--"));
  const recordIdsPath = args.find((a) => a.startsWith("--record-ids="))?.slice("--record-ids=".length);

  registerAllFamilies();
  const targets = requested.length > 0 ? requested : listReviewedFamilyIds();

  requireExplicitDatabaseConfirmation(args, options.dryRun);
  console.log(`Target database: ${maskedDatabaseTarget()}${options.dryRun ? "  [DRY RUN — no writes]" : ""}`);
  if (targets.length === 0) {
    console.log("No review reports found to apply.");
    return;
  }
  console.log(`Applying Claude Code reviews for ${targets.length} famil${targets.length === 1 ? "y" : "ies"}...\n`);

  const counts: Record<string, number> = {};
  // Exact inserted-row provenance, for a precise rollback (never relying on
  // a timestamp window alone) — only populated for rows this run actually
  // wrote (not dry-run, not "unchanged").
  const insertedRows: { familyId: string; id: string }[] = [];
  for (const familyId of targets) {
    const result = await processFamily(familyId, options);
    counts[result.outcome] = (counts[result.outcome] ?? 0) + 1;
    const label = { approved: "APPROVED", would_approve: "WOULD APPROVE", needs_changes: "FLAGGED", would_flag: "WOULD FLAG", unchanged: "UNCHANGED", blocked_by_human: "BLOCKED", rejected: "REJECTED", error: "ERROR" }[result.outcome] ?? result.outcome.toUpperCase();
    console.log(`${label.padEnd(14)}${familyId} — ${result.reason}`);
    if ("insertedId" in result && result.insertedId) insertedRows.push({ familyId, id: result.insertedId });
  }

  console.log(`\n${"=".repeat(60)}`);
  console.log(Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(", ") + `. Total: ${targets.length}.`);

  if (recordIdsPath && insertedRows.length > 0) {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(recordIdsPath, JSON.stringify({ writtenAt: new Date().toISOString(), targetDatabase: maskedDatabaseTarget(), insertedRows }, null, 2) + "\n", "utf8");
    console.log(`\nRecorded ${insertedRows.length} inserted row id(s) to ${recordIdsPath}`);
  }
}

main();
