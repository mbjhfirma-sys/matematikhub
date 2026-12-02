/**
 * Prints everything a Claude Code session needs to review one exercise
 * family's educational quality, in one shot — the manuscript, the real
 * lesson-context record, 3 representative generated examples (the SAME
 * ones the Anthropic-API reviewer sees, via the shared
 * review-examples.ts), the family's own declared metadata, and the
 * already-run deterministic math-verification result (which the
 * reviewer must treat as authoritative and NOT re-litigate — subscription-
 * based QA directive §4's "Claude's educational judgment must not
 * substitute for independent mathematical reference calculations").
 *
 * Usage:
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/dump-review-input.ts <familyId>
 */
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";
import { getFamily, hasFamily } from "../../src/lib/exercise-generation/registry";
import { getLessonContext } from "../../src/lib/exercise-generation/lesson-contexts";
import { getManuscriptEntry } from "../../src/lib/exercise-studio/manifest";
import { buildReviewExamples } from "../../src/lib/exercise-generation/quality/review-examples";
import { verifyFamilyMathematics } from "../../src/lib/exercise-generation/quality/math-verification";
import { computeFamilyContentHash } from "../../src/lib/exercise-generation/content-hash";
import { REVIEW_POLICY_VERSION, REQUIRED_REVIEW_CRITERIA } from "../../src/lib/exercise-generation/quality/claude-code-review";

registerAllFamilies();

const familyId = process.argv[2];
if (!familyId) {
  console.error("Usage: dump-review-input.ts <familyId>");
  process.exit(1);
}
if (!hasFamily(familyId)) {
  console.error(`Unknown family id: ${familyId}`);
  process.exit(1);
}

const family = getFamily(familyId);
const catalogueCode = family.supportedLessonCodes[0];
const context = getLessonContext(catalogueCode);
const manuscript = getManuscriptEntry(catalogueCode);
const examples = buildReviewExamples(family, context);
const mathVerification = verifyFamilyMathematics(family);
const contentHash = computeFamilyContentHash(family);

console.log(
  JSON.stringify(
    {
      reviewPolicyVersion: REVIEW_POLICY_VERSION,
      requiredReviewCriteria: REQUIRED_REVIEW_CRITERIA,
      familyId: family.familyId,
      generatorVersion: family.generatorVersion,
      contentHash,
      supportedLessonCodes: family.supportedLessonCodes,
      pedagogicalPurpose: family.pedagogicalPurpose,
      hasMisconceptionHook: !!family.buildMisconceptionFeedbackDa,
      primaryLessonCode: catalogueCode,
      manuscript: manuscript ? { hovedemne: manuscript.hovedemne, underemne: manuscript.underemne, laeringsmaal: manuscript.laeringsmaal, manuskrift: manuscript.manuskrift } : null,
      lessonContext: context,
      examples,
      // Copy this exact object into the written report's
      // `mathVerificationSnapshot` field — loadReviewReport rejects the
      // report outright if it doesn't match a fresh run byte-for-byte.
      mathVerificationSnapshot: {
        passed: mathVerification.passed,
        samplesChecked: mathVerification.samplesChecked,
        hasIndependentReferenceCheck: mathVerification.hasIndependentReferenceCheck,
        boundaryCasesChecked: mathVerification.boundaryCasesChecked,
        mathVerificationStatus: mathVerification.mathVerificationStatus,
      },
      mathVerificationIssueCount: mathVerification.issues.length,
    },
    null,
    2,
  ),
);

if (!mathVerification.passed) {
  console.error(
    `\nWARNING: this family FAILS deterministic math verification (${mathVerification.issues.length} issue(s)). ` +
      `Do not approve it regardless of educational quality — the math gate is the authority on correctness. ` +
      `Run auto-approve-families.ts or inspect math-verification.ts's output directly for the specific issues.`,
  );
}
