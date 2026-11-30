/**
 * Database-level verification that an approval becomes "stale" (not
 * silently still "approved") when the real, currently-registered family's
 * content hash no longer matches what was recorded at approval time —
 * the re-review-on-content-change mechanism this pass's educational-
 * quality audit flagged and `family-approval.ts` now implements.
 *
 * Can't literally edit a registered family's code mid-test, so this
 * inserts an approval row with a deliberately WRONG stored contentHash
 * (standing in for "the code changed since this was approved") and
 * confirms `getFamilyApprovalStatus` reports "stale", not "approved".
 * Also confirms a row with the REAL current hash still reads "approved",
 * and that `pickApprovedFamily` (the actual student-delivery gate) never
 * serves a stale family.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-content-hash-staleness.ts
 */
import { eq, and } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { exerciseFamilyApprovals } from "../../src/lib/db/schema/exercise-generation";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";
import { getFamily } from "../../src/lib/exercise-generation/registry";
import { computeFamilyContentHash } from "../../src/lib/exercise-generation/content-hash";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { pickApprovedFamily } from "../../src/lib/exercise-generation/instance-store";

registerAllFamilies();

const FAMILY_ID = "number-sets.classify.v1";
const GENERATOR_VERSION = "number-sets-classify-v1";
const CATALOGUE_CODE = "HF-MAT-C-01-01";

function branchEndpointId(url: string): string {
  return new URL(url).hostname.split(".")[0].replace(/-pooler$/, "");
}

function assertRunningAgainstIsolatedBranch(): void {
  const activeUrl = process.env.DATABASE_URL;
  const testUrl = process.env.TEST_DATABASE_URL;
  if (!activeUrl || !testUrl) {
    console.error("DATABASE_URL and TEST_DATABASE_URL must both be set.");
    process.exit(1);
  }
  if (branchEndpointId(activeUrl) !== branchEndpointId(testUrl)) {
    console.error(`Refusing to run: DATABASE_URL ("${branchEndpointId(activeUrl)}") is not the isolated TEST_DATABASE_URL branch ("${branchEndpointId(testUrl)}").`);
    process.exit(1);
  }
}

async function main() {
  assertRunningAgainstIsolatedBranch();

  const realHash = computeFamilyContentHash(getFamily(FAMILY_ID));
  const rowIds: string[] = [];

  try {
    const [staleRow] = await db
      .insert(exerciseFamilyApprovals)
      .values({
        familyId: FAMILY_ID,
        generatorVersion: GENERATOR_VERSION,
        decision: "approved",
        reviewer: "e2e-test-temporary@verify-content-hash-staleness.ts",
        notes: "Temporary, test-only row simulating a stale approval — removed at the end of this script.",
        contentHash: "0000000000000000000000000000000000000000000000000000000000000",
      })
      .returning({ id: exerciseFamilyApprovals.id });
    rowIds.push(staleRow.id);

    const staleStatus = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
    if (staleStatus !== "stale") throw new Error(`expected "stale", got "${staleStatus}"`);

    const pickedWhileStale = await pickApprovedFamily(CATALOGUE_CODE);
    if (pickedWhileStale !== null) throw new Error("pickApprovedFamily must never serve a stale family to students");

    console.log("OK  a mismatched content hash is reported as \"stale\", and never delivered to students");

    // Now approve for real, with the correct current hash — must read
    // back as "approved" (not stale), proving this isn't just "anything
    // that was ever approved becomes stale."
    const [freshRow] = await db
      .insert(exerciseFamilyApprovals)
      .values({
        familyId: FAMILY_ID,
        generatorVersion: GENERATOR_VERSION,
        decision: "approved",
        reviewer: "e2e-test-temporary@verify-content-hash-staleness.ts",
        notes: "Temporary, test-only row with a genuinely current hash — removed at the end of this script.",
        contentHash: realHash,
      })
      .returning({ id: exerciseFamilyApprovals.id });
    rowIds.push(freshRow.id);

    const freshStatus = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
    if (freshStatus !== "approved") throw new Error(`expected "approved" once the current hash is on file, got "${freshStatus}"`);

    console.log("OK  a matching content hash correctly reads back as \"approved\"");
    console.log("\nAll content-hash staleness checks passed against the isolated branch.");
  } finally {
    for (const id of rowIds) {
      await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, id));
    }
    const final = await db
      .select()
      .from(exerciseFamilyApprovals)
      .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
    if (final.length > 0) throw new Error("cleanup failed: approval rows remain for this family after the script finished");
  }
}

main();
