/**
 * Database-level verification for the 15 families completing chapters
 * 05 "Lineære ligninger" and 06 "Formler og formelomskrivning" — mirrors
 * verify-arithmetic-families.ts's own pattern exactly (generate a real
 * instance through the real persistence layer, grade a correct AND an
 * incorrect answer through the real generic grading path, confirm
 * completion persists and a fresh instance follows) — against the
 * isolated Neon test branch, never production.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-linear-equations-and-formulas.ts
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
  { familyId: "linear-equation.identify-solution.v1", generatorVersion: "linear-equation-basics-v2", catalogueCode: "HF-MAT-C-05-01" },
  { familyId: "linear-equation.recognize-form.v1", generatorVersion: "linear-equation-basics-v1", catalogueCode: "HF-MAT-C-05-02" },
  { familyId: "linear-equation.one-step-additive.v1", generatorVersion: "linear-equation-onestep-v1", catalogueCode: "HF-MAT-C-05-04" },
  { familyId: "linear-equation.one-step-multiplicative.v1", generatorVersion: "linear-equation-onestep-v1", catalogueCode: "HF-MAT-C-05-05" },
  { familyId: "linear-equation.both-sides.v1", generatorVersion: "linear-equation-advanced-v1", catalogueCode: "HF-MAT-C-05-07" },
  { familyId: "linear-equation.parentheses.v1", generatorVersion: "linear-equation-advanced-v1", catalogueCode: "HF-MAT-C-05-08" },
  { familyId: "linear-equation.fractions.v1", generatorVersion: "linear-equation-advanced-v1", catalogueCode: "HF-MAT-C-05-09" },
  { familyId: "linear-equation.verify-solution.v1", generatorVersion: "linear-equation-verify-v1", catalogueCode: "HF-MAT-C-05-10" },
  { familyId: "linear-equation.word-problem.v1", generatorVersion: "linear-equation-word-problem-v1", catalogueCode: "HF-MAT-C-05-13" },
  { familyId: "formula-basics.identify-components.v1", generatorVersion: "formula-basics-v1", catalogueCode: "HF-MAT-C-06-01" },
  { familyId: "formula-basics.substitute.v1", generatorVersion: "formula-basics-v1", catalogueCode: "HF-MAT-C-06-02" },
  { familyId: "formula-rearrange.isolate-linear.v1", generatorVersion: "formula-rearrange-v1", catalogueCode: "HF-MAT-C-06-03" },
  { familyId: "formula-rearrange.isolate-fraction.v1", generatorVersion: "formula-rearrange-v1", catalogueCode: "HF-MAT-C-06-04" },
  { familyId: "formula-rearrange.isolate-power-root.v1", generatorVersion: "formula-rearrange-v1", catalogueCode: "HF-MAT-C-06-05" },
  { familyId: "formula-model.from-text.v1", generatorVersion: "formula-model-v1", catalogueCode: "HF-MAT-C-06-06" },
];

function correctValueFor(answerKey: AnswerField): unknown {
  if (answerKey.kind === "decimal") return answerKey.expected;
  if (answerKey.kind === "expression") return answerKey.expected;
  if (answerKey.kind === "equation") return `${answerKey.lhs}=${answerKey.rhs}`;
  throw new Error(`verify-linear-equations-and-formulas: unexpected answer key kind "${answerKey.kind}"`);
}

function wrongValueFor(answerKey: AnswerField): unknown {
  if (answerKey.kind === "decimal") return answerKey.expected + 999;
  if (answerKey.kind === "expression") return `${answerKey.expected}+999`;
  if (answerKey.kind === "equation") return `${answerKey.lhs}=${answerKey.rhs}+999`;
  throw new Error(`verify-linear-equations-and-formulas: unexpected answer key kind "${answerKey.kind}"`);
}

async function verifyOne(familyId: string, generatorVersion: string, catalogueCode: string, userId: string): Promise<void> {
  const approvalIds: string[] = [];
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId,
      generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-linear-equations-and-formulas.ts",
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
    .values({ email: `linear-eq-formulas-verify-${randomUUID()}@test.invalid`, name: "Linear Equations & Formulas Verify (script)", passwordHash: "unused" })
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
  console.log(`\nAll ${FAMILIES.length} linear-equation and formula families verified at the database level against the isolated branch.`);
}

main();
