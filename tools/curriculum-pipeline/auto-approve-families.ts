/**
 * Autonomous QA directive — the orchestrator that replaces "a human must
 * click approve in Exercise Studio for every one of the 79 registered
 * families" (confirmed, at the time this was written, to have approved
 * exactly 0 of them — not because the content is bad, but because
 * manual review of 79 families never scaled) with a bounded, automated
 * gate: §2's deterministic math verification, then §3's AI educational
 * review, then §5's automatic approval — only once BOTH gates pass.
 *
 * What this does NOT do, by design, this pass: it does not attempt to
 * automatically rewrite a family's hints/explanations/params to force a
 * "needs_changes" verdict into "approved" (§4's "correct the
 * implementation" step is a real engineering task, done deliberately and
 * reviewed, not a scripted loop this orchestrator performs on its own).
 * A family that fails either gate is recorded with its full findings and
 * left unapproved — exactly §7's "keep uncertain or unresolved content
 * unpublished until adequately reviewed" — visible in Exercise Studio for
 * a human or a future focused pass to work through.
 *
 * Already-approved, non-stale families (by content hash) are skipped —
 * never re-spends an AI call re-reviewing content that hasn't changed.
 *
 * Usage:
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/auto-approve-families.ts --confirm-db=<hostname> [familyId ...]
 *   (no familyId arguments: runs every registered family; --confirm-db must match the live DATABASE_URL's hostname)
 */
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";
import { listFamilies, getFamily } from "../../src/lib/exercise-generation/registry";
import { getFamilyApprovalStatus, recordAutomatedQaDecision, isBlockedByHumanReview } from "../../src/lib/exercise-generation/family-approval";
import { verifyFamilyMathematics, isMathVerificationPublicationEligible } from "../../src/lib/exercise-generation/quality/math-verification";
import { reviewFamilyEducationalQuality } from "../../src/lib/exercise-generation/quality/ai-review";
import { maskedDatabaseTarget, requireExplicitDatabaseConfirmation } from "./db-target-guard";

async function processFamily(familyId: string, generatorVersion: string) {
  const family = getFamily(familyId);

  const mathResult = verifyFamilyMathematics(family);
  // "COMPLETE EDUCATIONAL REVIEWS AND RESUME PRODUCT DEVELOPMENT" directive:
  // this provider must require exactly the same independent-verification
  // bar the Claude Code review path enforces at its schema level — a
  // family whose mathVerificationStatus is "incomplete" must never reach
  // automatic approval, even if nothing actively contradicted itself
  // (mathResult.passed === true). Checking the shared helper, not the bare
  // `passed` flag, is what keeps the two providers from silently drifting
  // apart on this.
  if (!isMathVerificationPublicationEligible(mathResult)) {
    const notes = !mathResult.passed
      ? `Deterministic math verification found ${mathResult.issues.length} issue(s) across ${mathResult.samplesChecked} sampled seeds — AI review was not run. See mathVerification for detail.`
      : `Math verification status is "${mathResult.mathVerificationStatus}" — no independent mathematical evidence exists for this family, so it is not eligible for automatic publication regardless of AI review. AI review was not run.`;
    await recordAutomatedQaDecision(familyId, generatorVersion, {
      decision: "needs_changes",
      mathVerification: mathResult,
      aiReviewFindings: null,
      aiModel: null,
      notes,
    });
    return {
      familyId,
      outcome: "needs_changes" as const,
      reason: !mathResult.passed ? "math_verification_failed" : "math_verification_incomplete",
      issueCount: mathResult.issues.length,
    };
  }

  const aiResult = await reviewFamilyEducationalQuality(family);
  const approved = aiResult.verdict === "approve";
  await recordAutomatedQaDecision(familyId, generatorVersion, {
    decision: approved ? "approved" : "needs_changes",
    mathVerification: mathResult,
    aiReviewFindings: aiResult,
    aiModel: aiResult.model,
    notes: aiResult.summary,
  });
  return {
    familyId,
    outcome: approved ? ("approved" as const) : ("needs_changes" as const),
    reason: approved ? "both_gates_passed" : `ai_review_${aiResult.verdict}`,
    blockingFindings: aiResult.findings.filter((f) => f.severity === "blocking").length,
  };
}

async function main() {
  registerAllFamilies();
  const args = process.argv.slice(2);
  const requested = args.filter((a) => !a.startsWith("--"));
  const all = listFamilies();
  const targets = requested.length > 0 ? all.filter((f) => requested.includes(f.familyId)) : all;

  if (requested.length > 0 && targets.length !== requested.length) {
    const missing = requested.filter((id) => !targets.some((f) => f.familyId === id));
    console.error(`Unknown family id(s), not registered: ${missing.join(", ")}`);
    process.exit(1);
  }

  // "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §3: this
  // path writes real approval rows (and spends real Anthropic API
  // credits per family) — require the same explicit database
  // confirmation `apply-claude-code-reviews.ts` requires, rather than
  // merely printing the hostname.
  requireExplicitDatabaseConfirmation(args, false);
  console.log(`Target database: ${maskedDatabaseTarget()}`);
  console.log(`Running autonomous QA for ${targets.length} famil${targets.length === 1 ? "y" : "ies"}...\n`);

  let skipped = 0;
  let approved = 0;
  let needsChanges = 0;
  const flagged: { familyId: string; reason: string }[] = [];

  const overrideHumanReview = process.argv.includes("--override-human-review");

  for (const family of targets) {
    const status = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
    if (status === "approved") {
      skipped++;
      console.log(`SKIP      ${family.familyId} — already approved and content hash unchanged`);
      continue;
    }

    // Remaining-critical-corrections directive §5: never silently
    // override an explicit human rejection/needs-changes decision.
    if (!overrideHumanReview) {
      const blocking = await isBlockedByHumanReview(family.familyId, family.generatorVersion);
      if (blocking) {
        skipped++;
        console.log(`SKIP      ${family.familyId} — blocked by a human reviewer decision (${blocking.reviewer}, "${blocking.decision}"); re-run with --override-human-review to override`);
        continue;
      }
    }

    try {
      const result = await processFamily(family.familyId, family.generatorVersion);
      if (result.outcome === "approved") {
        approved++;
        console.log(`APPROVED  ${family.familyId}`);
      } else {
        needsChanges++;
        flagged.push({ familyId: family.familyId, reason: result.reason });
        console.log(`FLAGGED   ${family.familyId} — ${result.reason}`);
      }
    } catch (err) {
      needsChanges++;
      flagged.push({ familyId: family.familyId, reason: "orchestrator_error" });
      console.log(`ERROR     ${family.familyId} — ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  console.log(`\n${"=".repeat(60)}`);
  console.log(`${approved} approved, ${needsChanges} flagged for follow-up, ${skipped} already approved (skipped). Total: ${targets.length}.`);
  if (flagged.length > 0) {
    console.log(`\nFlagged families (see Exercise Studio for full findings):`);
    for (const f of flagged) console.log(`  - ${f.familyId} (${f.reason})`);
  }
}

main();
