/**
 * Database-level verification for Directive J items 3/4 — "connect
 * mastery to adaptive question generation" and "implement meaningful
 * adaptive difficulty." Confirms the real wiring, not just the pure
 * `deriveDifficultyLevel` function in isolation: as a student's real,
 * persisted `skillEvidence.state` changes, `getActiveExerciseInstance`
 * actually generates a structurally different instance (different
 * operation pool for basic-arithmetic.four-operations.v1, the one family
 * made difficulty-aware so far) — through the real instance-store code
 * path, not a hand-simulated one.
 *
 * Usage:
 *   DATABASE_URL="$TEST_DATABASE_URL" node --env-file=.env --import tsx \
 *     tools/curriculum-pipeline/verify-adaptive-difficulty.ts
 */
import { randomUUID } from "node:crypto";
import { eq, and } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, skills, users } from "../../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../../src/lib/db/schema/exercise-generation";
import { skillEvidence } from "../../src/lib/db/schema/evidence";
import { getActiveExerciseInstance, completeInstance } from "../../src/lib/exercise-generation/instance-store";
import type { BasicArithmeticParams } from "../../src/lib/exercise-generation/families/basic-arithmetic";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

registerAllFamilies();

const FAMILY = { familyId: "basic-arithmetic.four-operations.v1", generatorVersion: "basic-arithmetic-v1", catalogueCode: "HF-MAT-C-01-03" };

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`FAILED: ${message}`);
}

/** Generates and immediately completes several fresh instances (so each
 * call to getActiveExerciseInstance generates a genuinely new one, the
 * same "isComplete=true forces regeneration" rule the real app relies
 * on), returning the set of operations actually seen — a direct,
 * repeated sample of what the real pipeline hands this student right now. */
async function sampleOperationsAtCurrentEvidence(userId: string, n: number): Promise<Set<string>> {
  const ops = new Set<string>();
  for (let i = 0; i < n; i++) {
    const result = await getActiveExerciseInstance(userId, FAMILY.catalogueCode);
    if (result.status !== "active") throw new Error(`expected active, got ${result.status}`);
    ops.add((result.instance.params as BasicArithmeticParams).op);
    await completeInstance(result.instance.id, userId, 1, 1);
    await db.delete(exerciseInstances).where(eq(exerciseInstances.id, result.instance.id));
  }
  return ops;
}

async function main() {
  assertRunningAgainstIsolatedBranch();

  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY.familyId,
      generatorVersion: FAMILY.generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@verify-adaptive-difficulty.ts",
      notes: "Temporary, test-only approval — removed at the end of this script.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  const [user] = await db
    .insert(users)
    .values({ email: `adaptive-difficulty-verify-${randomUUID()}@test.invalid`, name: "Adaptive Difficulty Verify (script)", passwordHash: "unused" })
    .returning({ id: users.id });

  try {
    const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, FAMILY.catalogueCode)).limit(1);
    if (!lesson) throw new Error(`${FAMILY.catalogueCode} not found`);
    const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
    if (!skill) throw new Error(`${FAMILY.catalogueCode} has no skill row`);

    // No evidence at all yet -> foundational -> only +/-.
    const foundationalOps = await sampleOperationsAtCurrentEvidence(user.id, 12);
    assert(
      [...foundationalOps].every((op) => op === "+" || op === "−"),
      `with no evidence (foundational), expected only +/-, saw ${[...foundationalOps].join(",")}`,
    );

    // Promote to demonstrated_supported -> standard -> all 4 operations
    // reachable again (not restricted either way).
    await db.insert(skillEvidence).values({ userId: user.id, skillId: skill.id, state: "demonstrated_supported" });
    const standardOps = await sampleOperationsAtCurrentEvidence(user.id, 24);
    assert(standardOps.size === 4, `with demonstrated_supported (standard), expected all 4 operations reachable, saw ${[...standardOps].join(",")}`);

    // Promote to demonstrated_independent -> challenge -> only x/division.
    await db.update(skillEvidence).set({ state: "demonstrated_independent" }).where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id)));
    const challengeOps = await sampleOperationsAtCurrentEvidence(user.id, 12);
    assert(
      [...challengeOps].every((op) => op === "·" || op === "÷"),
      `with demonstrated_independent (challenge), expected only ×/÷, saw ${[...challengeOps].join(",")}`,
    );

    // retained should ALSO be challenge, same as demonstrated_independent.
    await db.update(skillEvidence).set({ state: "retained" }).where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id)));
    const retainedOps = await sampleOperationsAtCurrentEvidence(user.id, 8);
    assert(
      [...retainedOps].every((op) => op === "·" || op === "÷"),
      `with retained (challenge), expected only ×/÷, saw ${[...retainedOps].join(",")}`,
    );

    console.log("OK  adaptive difficulty — real skillEvidence state changes which operations getActiveExerciseInstance actually generates, verified end-to-end through the real pipeline.");
  } finally {
    await db.delete(exerciseInstances).where(eq(exerciseInstances.userId, user.id));
    await db.delete(skillEvidence).where(eq(skillEvidence.userId, user.id));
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
