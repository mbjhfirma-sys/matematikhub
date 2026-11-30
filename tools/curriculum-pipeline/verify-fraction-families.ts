/**
 * Database-level verification for the 7 new HF-MAT-C-02 (Brøkregning)
 * exercise families — mirrors verify-arithmetic-families.ts exactly
 * (generates through the real `exercise_instances` persistence layer,
 * grades a wrong AND a correct answer through the real grading path,
 * confirms completion and refresh/resume semantics), extended with the
 * one genuinely new answer-key kind this chapter introduces:
 * `ExactFractionAnswerKey`, graded via `gradeExactFraction` instead of
 * `gradeAnswerField`.
 *
 * Temporarily approves each family (isolated branch only), runs the
 * checks, then deletes every row it created and reverts the approvals.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-fraction-families.ts
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, users } from "../../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../../src/lib/db/schema/exercise-generation";
import { getActiveExerciseInstance, completeInstance, getInstanceAnswerKey } from "../../src/lib/exercise-generation/instance-store";
import { gradeAnswerField, type AnswerField } from "../../src/lib/curriculum-pipeline/answer-kinds";
import { gradeExactFraction, type ExactFractionAnswerKey } from "../../src/lib/math/fraction";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

registerAllFamilies();

const FAMILIES: { familyId: string; generatorVersion: string; catalogueCode: string }[] = [
  { familyId: "fraction-meaning.visualize.v1", generatorVersion: "fraction-meaning-v1", catalogueCode: "HF-MAT-C-02-01" },
  { familyId: "fraction-simplify.reduce.v1", generatorVersion: "fraction-simplify-v1", catalogueCode: "HF-MAT-C-02-02" },
  { familyId: "fraction-arithmetic.addition.v1", generatorVersion: "fraction-arithmetic-v1", catalogueCode: "HF-MAT-C-02-03" },
  { familyId: "fraction-arithmetic.subtraction.v1", generatorVersion: "fraction-arithmetic-v1", catalogueCode: "HF-MAT-C-02-04" },
  { familyId: "fraction-arithmetic.multiplication.v1", generatorVersion: "fraction-arithmetic-v1", catalogueCode: "HF-MAT-C-02-05" },
  { familyId: "fraction-arithmetic.division.v1", generatorVersion: "fraction-arithmetic-v1", catalogueCode: "HF-MAT-C-02-06" },
  { familyId: "fraction-algebra.simplify.v1", generatorVersion: "fraction-algebra-v1", catalogueCode: "HF-MAT-C-02-07" },
];

function isExactFractionAnswerKey(key: unknown): key is ExactFractionAnswerKey {
  return typeof key === "object" && key !== null && (key as { kind?: unknown }).kind === "exact-fraction";
}

async function verifyOne(familyId: string, generatorVersion: string, catalogueCode: string, userId: string): Promise<void> {
  const approvalIds: string[] = [];
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId,
      generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-fraction-families.ts",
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

    // Wrong answer first — must NOT complete the instance.
    const wrongOutcome = isExactFractionAnswerKey(answerKey)
      ? gradeExactFraction(answerKey, "999999/7")
      : gradeAnswerField(answerKey as AnswerField, -999999.5);
    if (wrongOutcome.correct) throw new Error(`${familyId}: a clearly-wrong answer was graded correct`);

    // Also confirm an equivalent-but-UNREDUCED answer is rejected, for the
    // exact-fraction families — the entire point of this chapter's own
    // answer kind, not just "is the value right".
    if (isExactFractionAnswerKey(answerKey)) {
      const unreduced = gradeExactFraction(answerKey, `${answerKey.numerator * 3}/${answerKey.denominator * 3}`);
      if (unreduced.correct) throw new Error(`${familyId}: an unreduced-but-equal answer was graded correct`);
    }

    // Correct answer — read back the persisted answer key itself and
    // confirm the real grading path accepts it.
    const correctOutcome = isExactFractionAnswerKey(answerKey)
      ? gradeExactFraction(answerKey, `${answerKey.numerator}/${answerKey.denominator}`)
      : gradeAnswerField(answerKey as AnswerField, `${(answerKey as { numerator: number }).numerator}/${(answerKey as { denominator: number }).denominator}`);
    if (!correctOutcome.correct) throw new Error(`${familyId}: the correct recomputed answer was graded incorrect`);

    const { lessonId } = await completeInstance(result.instance.id, userId, 1, 1);
    const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.id, lessonId)).limit(1);
    if (!lesson) throw new Error(`${familyId}: lesson not found after completion`);

    // Refresh/resume semantics: a second active-instance request after
    // completion must generate a NEW instance, not return the same one.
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
    .values({ email: `fraction-verify-${randomUUID()}@test.invalid`, name: "Fraction Verify (script)", passwordHash: "unused" })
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
  console.log(`\nAll ${FAMILIES.length} fraction families verified at the database level against the isolated branch.`);
}

main();
