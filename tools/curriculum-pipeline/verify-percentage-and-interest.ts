/**
 * Database-level verification for the 20 families completing chapters 07
 * "Procentregning" and 08 "Rentesregning" (Batch C) — mirrors
 * verify-linear-equations-and-formulas.ts's own pattern exactly (generate
 * a real instance through the real persistence layer, grade a correct AND
 * an incorrect answer through the real generic grading path, confirm
 * completion persists and a fresh instance follows) — against the
 * isolated Neon test branch, never production.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-percentage-and-interest.ts
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, users } from "../../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../../src/lib/db/schema/exercise-generation";
import { getActiveExerciseInstance, completeInstance, getInstanceAnswerKey } from "../../src/lib/exercise-generation/instance-store";
import { gradeAnswerField, type AnswerField } from "../../src/lib/curriculum-pipeline/answer-kinds";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

registerAllFamilies();

const FAMILIES: { familyId: string; generatorVersion: string; catalogueCode: string }[] = [
  { familyId: "percentage-basics.convert.v1", generatorVersion: "percentage-basics-convert-v1", catalogueCode: "HF-MAT-C-07-01" },
  { familyId: "percentage-calculate.of-quantity.v1", generatorVersion: "percentage-calculate-of-quantity-v1", catalogueCode: "HF-MAT-C-07-02" },
  { familyId: "percentage-calculate.share.v1", generatorVersion: "percentage-calculate-share-v1", catalogueCode: "HF-MAT-C-07-03" },
  { familyId: "percentage-calculate.find-original.v1", generatorVersion: "percentage-calculate-find-original-v1", catalogueCode: "HF-MAT-C-07-04" },
  { familyId: "percentage-rate.growth-rate.v1", generatorVersion: "percentage-rate-growth-rate-v1", catalogueCode: "HF-MAT-C-07-05" },
  { familyId: "percentage-rate.growth-factor.v1", generatorVersion: "percentage-rate-growth-factor-v1", catalogueCode: "HF-MAT-C-07-06" },
  { familyId: "percentage-change.apply-factor.v1", generatorVersion: "percentage-change-apply-factor-v1", catalogueCode: "HF-MAT-C-07-07" },
  { familyId: "percentage-change.find-rate.v1", generatorVersion: "percentage-change-find-rate-v1", catalogueCode: "HF-MAT-C-07-08" },
  { familyId: "percentage-change.repeated.v1", generatorVersion: "percentage-change-repeated-v1", catalogueCode: "HF-MAT-C-07-09" },
  { familyId: "percentage-points.vs-relative.v1", generatorVersion: "percentage-points-vs-relative-v1", catalogueCode: "HF-MAT-C-07-10" },
  { familyId: "interest-basics.compute-interest.v1", generatorVersion: "interest-basics-compute-interest-v1", catalogueCode: "HF-MAT-C-08-01" },
  { familyId: "interest-compound.year-by-year.v1", generatorVersion: "interest-compound-year-by-year-v1", catalogueCode: "HF-MAT-C-08-02" },
  { familyId: "interest-formula.capital-growth.v1", generatorVersion: "interest-formula-capital-growth-v1", catalogueCode: "HF-MAT-C-08-03" },
  { familyId: "interest-formula.one-step-rollforward.v1", generatorVersion: "interest-formula-one-step-rollforward-v1", catalogueCode: "HF-MAT-C-08-04" },
  { familyId: "interest-formula.find-starting-capital.v1", generatorVersion: "interest-formula-find-starting-capital-v1", catalogueCode: "HF-MAT-C-08-05" },
  { familyId: "interest-formula.find-rate.v1", generatorVersion: "interest-formula-find-rate-v1", catalogueCode: "HF-MAT-C-08-06" },
  { familyId: "interest-formula.find-periods.v1", generatorVersion: "interest-formula-find-periods-v1", catalogueCode: "HF-MAT-C-08-07" },
  { familyId: "interest-rate.convert-periods.v1", generatorVersion: "interest-rate-convert-periods-v1", catalogueCode: "HF-MAT-C-08-08" },
  { familyId: "interest-rate.negative-rate.v1", generatorVersion: "interest-rate-negative-rate-v1", catalogueCode: "HF-MAT-C-08-09" },
  { familyId: "interest-compare.two-accounts.v1", generatorVersion: "interest-compare-two-accounts-v1", catalogueCode: "HF-MAT-C-08-10" },
];

function correctValueFor(answerKey: AnswerField): unknown {
  if (answerKey.kind === "decimal") return answerKey.expected;
  throw new Error(`verify-percentage-and-interest: unexpected answer key kind "${answerKey.kind}"`);
}

function wrongValueFor(answerKey: AnswerField): unknown {
  if (answerKey.kind === "decimal") return answerKey.expected + 999;
  throw new Error(`verify-percentage-and-interest: unexpected answer key kind "${answerKey.kind}"`);
}

async function verifyOne(familyId: string, generatorVersion: string, catalogueCode: string, userId: string): Promise<void> {
  const approvalIds: string[] = [];
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId,
      generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-percentage-and-interest.ts",
      notes: "Temporary, test-only approval — removed at the end of this script. Not a production publication decision.",
    })
    .returning({ id: exerciseFamilyApprovals.id });
  approvalIds.push(approval.id);

  const createdInstanceIds: string[] = [];
  try {
    const result = await getActiveExerciseInstance(userId, catalogueCode);
    if (result.status !== "active") throw new Error(`${familyId}: expected active instance, got ${result.status}`);
    createdInstanceIds.push(result.instance.id);

    const answerKey = (await getInstanceAnswerKey(result.instance.id, userId)) as AnswerField;

    const wrongOutcome = gradeAnswerField(answerKey, wrongValueFor(answerKey));
    if (wrongOutcome.correct) throw new Error(`${familyId}: a clearly-wrong answer was graded correct`);

    const correctOutcome = gradeAnswerField(answerKey, correctValueFor(answerKey));
    if (!correctOutcome.correct) {
      throw new Error(`${familyId}: the correct recomputed answer was graded incorrect (${JSON.stringify(correctValueFor(answerKey))} vs ${JSON.stringify(answerKey)})`);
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
    .values({ email: `percentage-interest-verify-${randomUUID()}@test.invalid`, name: "Percentage & Interest Verify (script)", passwordHash: "unused" })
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
  console.log(`\nAll ${FAMILIES.length} percentage and interest families verified at the database level against the isolated branch.`);
}

main();
