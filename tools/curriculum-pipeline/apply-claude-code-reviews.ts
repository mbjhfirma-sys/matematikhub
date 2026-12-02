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
 * Usage:
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/apply-claude-code-reviews.ts [familyId ...]
 *   (no arguments: processes every family with a report file on disk)
 */
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";
import { getFamily, hasFamily } from "../../src/lib/exercise-generation/registry";
import { recordAutomatedQaDecision } from "../../src/lib/exercise-generation/family-approval";
import { verifyFamilyMathematics } from "../../src/lib/exercise-generation/quality/math-verification";
import { loadReviewReport, listReviewedFamilyIds } from "../../src/lib/exercise-generation/quality/claude-code-review";

async function processFamily(familyId: string) {
  if (!hasFamily(familyId)) return { familyId, outcome: "error" as const, reason: "family not registered" };
  const family = getFamily(familyId);

  const loaded = loadReviewReport(family);
  if (!loaded.ok) return { familyId, outcome: "rejected" as const, reason: `${loaded.reason}: ${loaded.detail}` };
  const { report } = loaded;

  // The one unconditional authority — re-run fresh, never read from the
  // report, exactly like the Anthropic-API path (auto-approve-families.ts).
  const mathResult = verifyFamilyMathematics(family);
  if (!mathResult.passed) {
    await recordAutomatedQaDecision(familyId, family.generatorVersion, {
      decision: "needs_changes",
      source: "claude_code_review",
      mathVerification: mathResult,
      aiReviewFindings: report,
      aiModel: report.reviewer.model,
      notes: `Deterministic math verification found ${mathResult.issues.length} issue(s) — the Claude Code review's own verdict ("${report.verdict}") was not consulted, since the math gate is authoritative and failed first.`,
    });
    return { familyId, outcome: "needs_changes" as const, reason: "math_verification_failed" };
  }

  const approved = report.verdict === "approve";
  await recordAutomatedQaDecision(familyId, family.generatorVersion, {
    decision: approved ? "approved" : "needs_changes",
    source: "claude_code_review",
    mathVerification: mathResult,
    aiReviewFindings: report,
    aiModel: report.reviewer.model,
    notes: report.summary,
  });
  return { familyId, outcome: approved ? ("approved" as const) : ("needs_changes" as const), reason: `claude_code_review_${report.verdict}` };
}

async function main() {
  registerAllFamilies();
  const requested = process.argv.slice(2);
  const targets = requested.length > 0 ? requested : listReviewedFamilyIds();

  if (targets.length === 0) {
    console.log("No review reports found to apply.");
    return;
  }
  console.log(`Applying Claude Code reviews for ${targets.length} famil${targets.length === 1 ? "y" : "ies"}...\n`);

  let approved = 0;
  let needsChanges = 0;
  let rejected = 0;
  for (const familyId of targets) {
    const result = await processFamily(familyId);
    if (result.outcome === "approved") {
      approved++;
      console.log(`APPROVED  ${familyId}`);
    } else if (result.outcome === "needs_changes") {
      needsChanges++;
      console.log(`FLAGGED   ${familyId} — ${result.reason}`);
    } else {
      rejected++;
      console.log(`REJECTED  ${familyId} — ${result.reason}`);
    }
  }

  console.log(`\n${"=".repeat(60)}`);
  console.log(`${approved} approved, ${needsChanges} flagged, ${rejected} rejected (missing/malformed/stale report). Total: ${targets.length}.`);
}

main();
