/**
 * Database-level verification for the 9 new families completing chapter
 * 09 "Funktionsforståelse" (Batch D's first chapter) — mirrors
 * verify-percentage-and-interest.ts's own pattern, extended to grade
 * through `gradeSingleAnswerKey` (not raw `gradeAnswerField`) so it
 * covers both the `decimal` answer kind (7 families) AND the new `point`
 * answer kind (2 families: coordinate-system.plot-point.v1,
 * function-graph.construct.v1) through the exact same dispatch a real
 * student submission goes through.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-chapter9-functions.ts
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
  { familyId: "function-notation.evaluate.v1", generatorVersion: "function-notation-evaluate-v1", catalogueCode: "HF-MAT-C-09-03" },
  { familyId: "coordinate-system.plot-point.v1", generatorVersion: "coordinate-system-plot-point-v1", catalogueCode: "HF-MAT-C-09-04" },
  { familyId: "function-values.evaluate.v1", generatorVersion: "function-values-evaluate-v1", catalogueCode: "HF-MAT-C-09-05" },
  { familyId: "function-table.complete.v1", generatorVersion: "function-table-complete-v1", catalogueCode: "HF-MAT-C-09-06" },
  { familyId: "function-graph.construct.v1", generatorVersion: "function-graph-construct-v1", catalogueCode: "HF-MAT-C-09-07" },
  { familyId: "function-graph.read-value.v1", generatorVersion: "function-graph-read-value-v1", catalogueCode: "HF-MAT-C-09-08" },
  { familyId: "function-graph.find-input.v1", generatorVersion: "function-graph-find-input-v1", catalogueCode: "HF-MAT-C-09-09" },
  { familyId: "function-model.domain-boundary.v1", generatorVersion: "function-model-domain-boundary-v1", catalogueCode: "HF-MAT-C-09-11" },
  { familyId: "function-graph.intercepts.v1", generatorVersion: "function-graph-intercepts-v1", catalogueCode: "HF-MAT-C-09-12" },
  { familyId: "function-intersection.find-point.v1", generatorVersion: "function-intersection-find-point-v1", catalogueCode: "HF-MAT-C-09-13" },
];

function correctSubmissionFor(answerKey: unknown): string {
  const key = answerKey as { kind: string; expected?: number; x?: number; y?: number };
  if (key.kind === "decimal") return String(key.expected);
  if (key.kind === "point") return `${key.x},${key.y}`;
  throw new Error(`verify-chapter9-functions: unexpected answer key kind "${key.kind}"`);
}

function wrongSubmissionFor(answerKey: unknown): string {
  const key = answerKey as { kind: string; expected?: number; x?: number; y?: number };
  if (key.kind === "decimal") return String((key.expected ?? 0) + 999);
  if (key.kind === "point") return `${(key.x ?? 0) + 999},${(key.y ?? 0) + 999}`;
  throw new Error(`verify-chapter9-functions: unexpected answer key kind "${key.kind}"`);
}

async function verifyOne(familyId: string, generatorVersion: string, catalogueCode: string, userId: string): Promise<void> {
  const approvalIds: string[] = [];
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId,
      generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-chapter9-functions.ts",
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
    .values({ email: `chapter9-functions-verify-${randomUUID()}@test.invalid`, name: "Chapter 9 Functions Verify (script)", passwordHash: "unused" })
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
  console.log(`\nAll ${FAMILIES.length} chapter-9 function families verified at the database level against the isolated branch.`);
}

main();
