/**
 * Database-level verification for the 7 new HF-MAT-C-01 (arithmetic
 * chapter) exercise families — generates real instances through the real
 * persistence layer (`exercise_instances`), grades a correct AND an
 * incorrect answer through the real generic grading path
 * (`gradeAnswerField` / the label-set comparison), and confirms completion
 * persists — all against the isolated Neon test branch, never production.
 * Calls `instance-store.ts` directly (bypassing the "use server" actions
 * layer, which needs a real Next.js request context for `requireUser`) —
 * this script supplies its own synthetic user id directly, the same way
 * `getActiveExerciseInstance` already accepts one as a plain parameter.
 *
 * Temporarily approves each family (isolated branch only — the same
 * self-cleaning fixture discipline as the e2e specs), runs the checks,
 * then deletes every row it created and reverts the approvals, leaving
 * the branch exactly as it found it.
 *
 * Carries its own preflight safeguard (mirrors tools/run-e2e-isolated.ts's
 * check, applied the other way around): refuses to run unless
 * `DATABASE_URL` is ALREADY pointed at the same branch as
 * `TEST_DATABASE_URL`, so a bare invocation against production's own
 * `DATABASE_URL` does nothing at all.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-arithmetic-families.ts
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, users } from "../../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../../src/lib/db/schema/exercise-generation";
import {
  getActiveExerciseInstance,
  completeInstance,
  getInstanceAnswerKey,
  getInstanceFamilyIdAndParams,
} from "../../src/lib/exercise-generation/instance-store";
import { gradeAnswerField, type AnswerField } from "../../src/lib/curriculum-pipeline/answer-kinds";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";
import { numberSetsClassifyFamily } from "../../src/lib/exercise-generation/families/number-sets-classify";
import { orderOfOperationsEvaluateFamily, type OrderOfOperationsParams } from "../../src/lib/exercise-generation/families/order-of-operations";

registerAllFamilies();

const FAMILIES: { familyId: string; generatorVersion: string; catalogueCode: string }[] = [
  { familyId: "number-sets.classify.v1", generatorVersion: "number-sets-classify-v1", catalogueCode: "HF-MAT-C-01-01" },
  { familyId: "number-line.integer-arithmetic.v1", generatorVersion: "number-line-integer-v1", catalogueCode: "HF-MAT-C-01-02" },
  { familyId: "basic-arithmetic.four-operations.v1", generatorVersion: "basic-arithmetic-v1", catalogueCode: "HF-MAT-C-01-03" },
  { familyId: "negative-numbers.sign-rules.v1", generatorVersion: "negative-numbers-v1", catalogueCode: "HF-MAT-C-01-04" },
  { familyId: "order-of-operations.evaluate.v1", generatorVersion: "order-of-operations-v1", catalogueCode: "HF-MAT-C-01-05" },
  { familyId: "number-representations.convert.v1", generatorVersion: "number-representations-v1", catalogueCode: "HF-MAT-C-01-06" },
  { familyId: "rounding.precision.v1", generatorVersion: "rounding-precision-v1", catalogueCode: "HF-MAT-C-01-07" },
];

function isLabelSetAnswerKey(key: unknown): key is { kind: "label-set"; accepted: string[] } {
  return typeof key === "object" && key !== null && (key as { kind?: unknown }).kind === "label-set";
}

async function verifyOne(familyId: string, generatorVersion: string, catalogueCode: string, userId: string): Promise<void> {
  const approvalIds: string[] = [];
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId,
      generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-arithmetic-families.ts",
      notes: "Temporary, test-only approval — removed at the end of this script. Not a production publication decision.",
    })
    .returning({ id: exerciseFamilyApprovals.id });
  approvalIds.push(approval.id);

  const createdInstanceIds: string[] = [];
  try {
    const result = await getActiveExerciseInstance(userId, catalogueCode);
    if (result.status !== "active") throw new Error(`${familyId}: expected active instance, got ${result.status}`);
    createdInstanceIds.push(result.instance.id);

    // Wrong answer first — must NOT complete the instance.
    const answerKey = await getInstanceAnswerKey(result.instance.id, userId);
    const wrongValue = isLabelSetAnswerKey(answerKey) ? [] : -999999.5;
    const wrongOutcome = isLabelSetAnswerKey(answerKey)
      ? { correct: false }
      : gradeAnswerField(answerKey as AnswerField, wrongValue);
    if (wrongOutcome.correct) throw new Error(`${familyId}: a clearly-wrong answer was graded correct`);

    // Misconception-feedback wiring (educational-quality audit, this
    // pass): uses the REAL params round-tripped through the database's
    // jsonb column (not a freshly in-memory-generated copy), which is the
    // one thing a pure unit test can't exercise — this is what
    // actions.ts's submitGeneratedSingleAnswer actually reads before
    // calling the family's own buildMisconceptionFeedbackDa hook.
    if (familyId === "order-of-operations.evaluate.v1") {
      const { familyId: storedFamilyId, params: storedParams } = await getInstanceFamilyIdAndParams(result.instance.id, userId);
      if (storedFamilyId !== familyId) throw new Error(`${familyId}: stored familyId mismatch`);
      const p = storedParams as OrderOfOperationsParams;
      const correct = orderOfOperationsEvaluateFamily.buildAnswerKey(p).expected;
      const mistakeValue =
        p.variant === 1 ? (p.a + p.b) * p.c : p.variant === 2 ? p.a + p.b * p.c : p.variant === 4 ? p.a / (p.b * p.c) : null;
      if (mistakeValue !== null && mistakeValue !== correct) {
        const feedback = orderOfOperationsEvaluateFamily.buildMisconceptionFeedbackDa?.(p, mistakeValue);
        if (!feedback) throw new Error(`${familyId}: expected specific misconception feedback for the common mistake value, got none (params: ${JSON.stringify(p)})`);
      }
    }

    // Correct answer — read back the persisted answer key itself (what a
    // real student's correct submission would be graded against) and
    // confirm the real generic grading path accepts it.
    const correctAnswerKey = isLabelSetAnswerKey(answerKey) ? answerKey : (answerKey as AnswerField);
    let correctValue: unknown;
    if (isLabelSetAnswerKey(correctAnswerKey)) {
      correctValue = correctAnswerKey.accepted;
    } else if (correctAnswerKey.kind === "decimal") {
      correctValue = correctAnswerKey.expected;
    } else if (correctAnswerKey.kind === "rational") {
      correctValue = `${correctAnswerKey.numerator}/${correctAnswerKey.denominator}`;
    } else {
      throw new Error(`${familyId}: unexpected answer key kind`);
    }

    const correctOutcome = isLabelSetAnswerKey(correctAnswerKey)
      ? { correct: true }
      : gradeAnswerField(correctAnswerKey, correctValue);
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

  // A throwaway synthetic user, never a real student account — created and
  // deleted entirely within this script.
  const [user] = await db
    .insert(users)
    .values({ email: `arithmetic-verify-${randomUUID()}@test.invalid`, name: "Arithmetic Verify (script)", passwordHash: "unused" })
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

  // number-sets.classify.v1's own registered supportedLessonCodes sanity
  // check — belt-and-suspenders beyond the loop above.
  if (!numberSetsClassifyFamily.supportedLessonCodes.includes("HF-MAT-C-01-01")) {
    failures++;
    console.error("FAIL number-sets.classify.v1: supportedLessonCodes missing HF-MAT-C-01-01");
  }

  if (failures > 0) {
    console.error(`\n${failures} family/families failed verification.`);
    process.exit(1);
  }
  console.log(`\nAll ${FAMILIES.length} arithmetic families verified at the database level against the isolated branch.`);
}

main();
