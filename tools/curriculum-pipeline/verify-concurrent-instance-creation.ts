/**
 * Database-level verification for critical integration audit section 8 —
 * "a read-before-insert concurrency risk when creating active exercise
 * instances." Fires many genuinely concurrent getActiveExerciseInstance
 * calls for the SAME (user, lesson, mode) and confirms exactly one
 * exercise_instances row is ever created, with every caller resolving to
 * that same row — not a probabilistic check, a direct count against the
 * isolated branch afterward.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-concurrent-instance-creation.ts
 */
import { randomUUID } from "node:crypto";
import { eq, and } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, users } from "../../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../../src/lib/db/schema/exercise-generation";
import { getActiveExerciseInstance } from "../../src/lib/exercise-generation/instance-store";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

registerAllFamilies();

const FAMILY = { familyId: "basic-arithmetic.four-operations.v1", generatorVersion: "basic-arithmetic-v1", catalogueCode: "HF-MAT-C-01-03" };
const CONCURRENCY = 10;

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`FAILED: ${message}`);
}

async function main() {
  assertRunningAgainstIsolatedBranch();

  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY.familyId,
      generatorVersion: FAMILY.generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-concurrent-instance-creation.ts",
      notes: "Temporary, test-only approval — removed at the end of this script.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  const [user] = await db
    .insert(users)
    .values({ email: `concurrency-verify-${randomUUID()}@test.invalid`, name: "Concurrency Verify (script)", passwordHash: "unused" })
    .returning({ id: users.id });

  try {
    // Genuinely concurrent — all CONCURRENCY calls start before any of
    // them can possibly have inserted yet, same shape as a double-click
    // or two browser tabs hitting the server at once.
    const results = await Promise.all(
      Array.from({ length: CONCURRENCY }, () => getActiveExerciseInstance(user.id, FAMILY.catalogueCode)),
    );

    for (const r of results) {
      if (r.status !== "active") throw new Error(`expected every concurrent call to succeed, got "${r.status}"`);
    }
    const instanceIds = new Set(results.map((r) => (r.status === "active" ? r.instance.id : null)));
    assert(instanceIds.size === 1, `all ${CONCURRENCY} concurrent calls must resolve to the SAME instance id, got ${instanceIds.size} distinct ids`);

    const rows = await db.select().from(exerciseInstances).where(and(eq(exerciseInstances.userId, user.id), eq(exerciseInstances.lessonId, (await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, FAMILY.catalogueCode)).limit(1))[0].id)));
    assert(rows.length === 1, `exactly one exercise_instances row must exist after ${CONCURRENCY} concurrent creation attempts, found ${rows.length}`);

    console.log(`OK  ${CONCURRENCY} concurrent getActiveExerciseInstance calls all resolved to the same single instance (${[...instanceIds][0]}); exactly 1 row exists in the database.`);

    await db.delete(exerciseInstances).where(eq(exerciseInstances.id, rows[0].id));
  } finally {
    await db.delete(users).where(eq(users.id, user.id));
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
}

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
    console.error(
      `Refusing to run: DATABASE_URL ("${branchEndpointId(activeUrl)}") is not the isolated TEST_DATABASE_URL branch ` +
        `("${branchEndpointId(testUrl)}"). Invoke this script with DATABASE_URL="$TEST_DATABASE_URL" — see this file's own header comment.`,
    );
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
