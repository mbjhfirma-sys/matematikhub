/**
 * Database-level verification for the 7 new HF-MAT-C-03 (Potenser og
 * rødder) exercise families — mirrors verify-arithmetic-families.ts
 * exactly. Every one of these 7 families' answer keys is a plain
 * `AnswerField` (decimal, rational, or unordered_set of decimals), so
 * this script needs no custom answer-key handling beyond what
 * `verify-arithmetic-families.ts` already does for number-sets.classify's
 * label-set — it's reused unchanged here for completeness, even though
 * no family in this chapter actually produces that kind.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-power-and-roots-families.ts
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
  { familyId: "power-meaning.evaluate.v1", generatorVersion: "power-meaning-v1", catalogueCode: "HF-MAT-C-03-01" },
  { familyId: "power-rules.simplify.v1", generatorVersion: "power-rules-v1", catalogueCode: "HF-MAT-C-03-02" },
  { familyId: "power-exponents.zero-negative.v1", generatorVersion: "power-exponents-v1", catalogueCode: "HF-MAT-C-03-03" },
  { familyId: "root-meaning.square-root.v1", generatorVersion: "root-meaning-square-root-v1", catalogueCode: "HF-MAT-C-03-04" },
  { familyId: "root-meaning.nth-root.v1", generatorVersion: "root-meaning-nth-root-v1", catalogueCode: "HF-MAT-C-03-05" },
  { familyId: "power-equations.isolate-root.v1", generatorVersion: "power-equations-v1", catalogueCode: "HF-MAT-C-03-06" },
  { familyId: "scientific-notation.convert.v1", generatorVersion: "scientific-notation-v1", catalogueCode: "HF-MAT-C-03-07" },
];

function correctValueFor(answerKey: AnswerField): unknown {
  switch (answerKey.kind) {
    case "decimal":
      return answerKey.expected;
    case "rational":
      return `${answerKey.numerator}/${answerKey.denominator}`;
    case "unordered_set":
      return answerKey.expected.map((f) => correctValueFor(f));
    default:
      throw new Error(`verify-power-and-roots-families: unexpected answer key kind "${answerKey.kind}"`);
  }
}

async function verifyOne(familyId: string, generatorVersion: string, catalogueCode: string, userId: string): Promise<void> {
  const approvalIds: string[] = [];
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId,
      generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-power-and-roots-families.ts",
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

    const wrongValue = answerKey.kind === "unordered_set" ? [-999999, -999998] : -999999.5;
    const wrongOutcome = gradeAnswerField(answerKey, wrongValue);
    if (wrongOutcome.correct) throw new Error(`${familyId}: a clearly-wrong answer was graded correct`);

    const correctValue = correctValueFor(answerKey);
    const correctOutcome = gradeAnswerField(answerKey, correctValue);
    if (!correctOutcome.correct) throw new Error(`${familyId}: the correct recomputed answer was graded incorrect (${JSON.stringify(correctValue)} vs ${JSON.stringify(answerKey)})`);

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
    .values({ email: `power-roots-verify-${randomUUID()}@test.invalid`, name: "Power/Roots Verify (script)", passwordHash: "unused" })
    .returning({ id: users.id });

  let failures = 0;
  try {
    for (const f of FAMILIES) {
      // power-equations.isolate-root.v1 is probabilistic over order 2 vs 3
      // (two different answer-key shapes) — run it several times so both
      // shapes are actually exercised at least once per invocation.
      const runs = f.familyId === "power-equations.isolate-root.v1" ? 6 : 1;
      for (let i = 0; i < runs; i++) {
        try {
          await verifyOne(f.familyId, f.generatorVersion, f.catalogueCode, user.id);
        } catch (err) {
          failures++;
          console.error(`FAIL ${f.familyId} (run ${i + 1}/${runs}):`, err);
        }
      }
    }
  } finally {
    await db.delete(users).where(eq(users.id, user.id));
  }

  if (failures > 0) {
    console.error(`\n${failures} family/families failed verification.`);
    process.exit(1);
  }
  console.log(`\nAll ${FAMILIES.length} power-and-roots families verified at the database level against the isolated branch.`);
}

main();
