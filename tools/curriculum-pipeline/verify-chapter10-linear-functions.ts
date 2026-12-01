/**
 * Database-level verification for the first 3 families of Batch D's
 * chapter 10 ("Lineære funktioner") — mirrors
 * verify-chapter9-functions.ts's own pattern. All 3 use the plain
 * `decimal` answer kind (no new answer kind needed this time).
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-chapter10-linear-functions.ts
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, users } from "../../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../../src/lib/db/schema/exercise-generation";
import { getActiveExerciseInstance, completeInstance, getInstanceAnswerKey } from "../../src/lib/exercise-generation/instance-store";
import { gradeSingleAnswerKey } from "../../src/lib/exercise-generation/grade-single-answer";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

registerAllFamilies();

const FAMILIES: { familyId: string; generatorVersion: string; catalogueCode: string }[] = [
  { familyId: "linear-function.slope-from-points.v1", generatorVersion: "linear-function-slope-from-points-v1", catalogueCode: "HF-MAT-C-10-02" },
  { familyId: "linear-function.intercept-from-point.v1", generatorVersion: "linear-function-intercept-from-point-v1", catalogueCode: "HF-MAT-C-10-03" },
  { familyId: "linear-function.read-graph.v1", generatorVersion: "linear-function-read-graph-v1", catalogueCode: "HF-MAT-C-10-05" },
];

function correctSubmissionFor(answerKey: unknown): string {
  const key = answerKey as { kind: string; expected?: number };
  if (key.kind !== "decimal") throw new Error(`verify-chapter10-linear-functions: unexpected answer key kind "${key.kind}"`);
  return String(key.expected);
}

function wrongSubmissionFor(answerKey: unknown): string {
  const key = answerKey as { kind: string; expected?: number };
  return String((key.expected ?? 0) + 999);
}

async function verifyOne(familyId: string, generatorVersion: string, catalogueCode: string, userId: string): Promise<void> {
  const approvalIds: string[] = [];
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId,
      generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-chapter10-linear-functions.ts",
      notes: "Temporary, test-only approval — removed at the end of this script. Not a production publication decision.",
    })
    .returning({ id: exerciseFamilyApprovals.id });
  approvalIds.push(approval.id);

  const createdInstanceIds: string[] = [];
  try {
    const result = await getActiveExerciseInstance(userId, catalogueCode);
    if (result.status !== "active") throw new Error(`${familyId}: expected active instance, got ${result.status}`);
    createdInstanceIds.push(result.instance.id);

    const answerKey = await getInstanceAnswerKey(result.instance.id, userId);

    const wrongOutcome = gradeSingleAnswerKey(answerKey, wrongSubmissionFor(answerKey));
    if (wrongOutcome.correct) throw new Error(`${familyId}: a clearly-wrong answer was graded correct`);

    const correctOutcome = gradeSingleAnswerKey(answerKey, correctSubmissionFor(answerKey));
    if (!correctOutcome.correct) {
      throw new Error(`${familyId}: the correct recomputed answer was graded incorrect (${correctSubmissionFor(answerKey)} vs ${JSON.stringify(answerKey)})`);
    }

    const { lessonId } = await completeInstance(result.instance.id, userId, 1, 1);
    const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.id, lessonId)).limit(1);
    if (!lesson) throw new Error(`${familyId}: lesson not found after completion`);

    const second = await getActiveExerciseInstance(userId, catalogueCode);
    if (second.status !== "active") throw new Error(`${familyId}: expected a fresh active instance after completion`);
    createdInstanceIds.push(second.instance.id);
    if (second.instance.id === result.instance.id) throw new Error(`${familyId}: completed instance was returned again instead of a fresh one`);

    console.log(`OK  ${familyId} (${catalogueCode})`);
  } finally {
    for (const id of createdInstanceIds) {
      await db.delete(exerciseInstances).where(eq(exerciseInstances.id, id));
    }
    for (const id of approvalIds) {
      await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, id));
    }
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

async function main() {
  assertRunningAgainstIsolatedBranch();

  const [user] = await db
    .insert(users)
    .values({ email: `chapter10-linear-functions-verify-${randomUUID()}@test.invalid`, name: "Chapter 10 Linear Functions Verify (script)", passwordHash: "unused" })
    .returning({ id: users.id });

  let failures = 0;
  try {
    for (const f of FAMILIES) {
      try {
        await verifyOne(f.familyId, f.generatorVersion, f.catalogueCode, user.id);
      } catch (err) {
        failures++;
        console.error(`FAIL ${f.familyId}:`, err);
      }
    }
  } finally {
    await db.delete(users).where(eq(users.id, user.id));
  }

  if (failures > 0) {
    console.error(`\n${failures} family/families failed verification.`);
    process.exit(1);
  }
  console.log(`\nAll ${FAMILIES.length} chapter-10 linear-function families verified at the database level against the isolated branch.`);
}

main();
