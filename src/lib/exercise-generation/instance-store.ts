import { randomUUID } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { exerciseInstances } from "@/lib/db/schema/exercise-generation";
import { lessons } from "@/lib/db/schema/lessons";
import { createRng } from "./rng";
import { getFamily, hasFamily } from "./registry";
import { registerAllFamilies } from "./families/index";
import { getLessonContext, getLessonContextOrNull } from "./lesson-contexts";
import { getFamilyApprovalStatus } from "./family-approval";

registerAllFamilies();

/**
 * The shared, reusable persistence layer behind runtime exercise delivery
 * (master prompt's explicit instruction: "a student opens a lesson... the
 * generator produces a new mathematical instance... progress and mastery
 * evidence are persisted" — and "refreshing the browser must restore the
 * same exercise instance and relevant student work").
 *
 * One `exercise_instances` row IS the delivered exercise: generated once
 * (seed -> params are fixed at insert time, never regenerated on a later
 * read), then mutated in place as the student works through it. Reading it
 * again (a refresh, returning to the lesson later) returns the exact same
 * row — not a new instance — until it's completed, at which point the next
 * request generates a fresh one. This is the "generating a new exercise
 * must be an intentional action... not an accident of navigation" rule.
 */

export type ClientExerciseInstance = {
  id: string;
  familyId: string;
  generatorVersion: string;
  params: unknown;
  promptDa: string;
  hintsDa: string[];
  stage: string;
  studentState: Record<string, unknown>;
  hintUsed: boolean;
  isComplete: boolean;
  // Only ever populated once the instance is actually complete — never
  // leaked ahead of that, same discipline the static triangle_task content
  // already follows (no stored answer, derived only at grading time).
  explanationDa: string | null;
};

export type ActiveInstanceResult =
  | { status: "not_approved"; compatibleFamilyIds: string[] }
  | { status: "active"; instance: ClientExerciseInstance };

function toClient(row: typeof exerciseInstances.$inferSelect): ClientExerciseInstance {
  return {
    id: row.id,
    familyId: row.familyId,
    generatorVersion: row.generatorVersion,
    params: row.params,
    promptDa: row.promptDa,
    hintsDa: row.hintsDa,
    stage: row.stage,
    studentState: row.studentState,
    hintUsed: row.hintUsed,
    isComplete: row.isComplete,
    explanationDa: row.isComplete ? row.explanationDa : null,
  };
}

/** Only a family whose exact (familyId, generatorVersion) has a human
 * "approved" decision on file is eligible — reviewing one instance is not
 * reviewing the family, but once the family itself is approved, every
 * instance it generates afterward is eligible without further per-instance
 * sign-off (still subject to the same runtime validation every instance
 * already passes through at generation time). */
export async function pickApprovedFamily(catalogueCode: string) {
  const context = getLessonContextOrNull(catalogueCode);
  if (!context) return null; // no lesson context yet — the normal state for most lessons, not an error
  for (const familyId of context.compatibleFamilyIds) {
    // A context may name a planned-but-not-yet-built family (the curriculum-
    // context pipeline runs ahead of family construction by design) — that's
    // the normal state for most contexts today, not a bug, so skip rather
    // than let the registry's own throwing getFamily crash every explore page.
    if (!hasFamily(familyId)) continue;
    const family = getFamily(familyId);
    if (!family.supportedLessonCodes.includes(catalogueCode)) continue;
    const status = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
    if (status === "approved") return family;
  }
  return null;
}

export async function getActiveExerciseInstance(userId: string, catalogueCode: string): Promise<ActiveInstanceResult> {
  const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);

  const context = getLessonContext(catalogueCode);
  const family = await pickApprovedFamily(catalogueCode);
  if (!family) return { status: "not_approved", compatibleFamilyIds: [...context.compatibleFamilyIds] };

  const [existing] = await db
    .select()
    .from(exerciseInstances)
    .where(and(eq(exerciseInstances.userId, userId), eq(exerciseInstances.lessonId, lesson.id), eq(exerciseInstances.isComplete, false)))
    .orderBy(desc(exerciseInstances.createdAt))
    .limit(1);
  if (existing) return { status: "active", instance: toClient(existing) };

  // No incomplete instance on file — generate a fresh one. The seed is
  // randomly chosen (not a fixed/reused value) because this is live
  // delivery, not a reproducibility test — but it IS stored, so this exact
  // instance can be regenerated byte-for-byte later for audit/debugging
  // from (familyId, generatorVersion, catalogueCode, seed) alone.
  const seed = randomUUID();
  const rng = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
  const params = family.generateParams(rng, context);
  const issues = family.validateParams(params);
  if (issues.length > 0) {
    throw new Error(`generated instance failed runtime validation (generator bug): ${issues.join("; ")}`);
  }

  const [inserted] = await db
    .insert(exerciseInstances)
    .values({
      userId,
      lessonId: lesson.id,
      familyId: family.familyId,
      generatorVersion: family.generatorVersion,
      seed,
      params,
      promptDa: family.buildPromptDa(params),
      hintsDa: family.buildHintsDa(params),
      explanationDa: family.buildExplanationDa(params),
      answerKey: family.buildAnswerKey(params),
      stage: family.initialStage,
      studentState: {},
    })
    .returning();

  return { status: "active", instance: toClient(inserted) };
}

async function getOwnInstanceRow(instanceId: string, userId: string) {
  const [row] = await db
    .select()
    .from(exerciseInstances)
    .where(and(eq(exerciseInstances.id, instanceId), eq(exerciseInstances.userId, userId)))
    .limit(1);
  if (!row) throw new Error("exercise instance not found (or does not belong to this user)");
  return row;
}

export async function updateInstanceState(
  instanceId: string,
  userId: string,
  patch: { stage?: string; studentState?: Record<string, unknown>; hintUsed?: boolean },
): Promise<void> {
  await getOwnInstanceRow(instanceId, userId); // ownership check — throws if this isn't the caller's own instance
  await db
    .update(exerciseInstances)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(exerciseInstances.id, instanceId));
}

export async function completeInstance(
  instanceId: string,
  userId: string,
  correctCount: number,
  totalCount: number,
): Promise<{ explanationDa: string; lessonId: string }> {
  const row = await getOwnInstanceRow(instanceId, userId);
  await db
    .update(exerciseInstances)
    .set({ isComplete: true, correctCount, totalCount, updatedAt: new Date() })
    .where(eq(exerciseInstances.id, instanceId));
  return { explanationDa: row.explanationDa, lessonId: row.lessonId };
}

/** Server-side only — never sent to the client ahead of completion. */
export async function getInstanceAnswerKey(instanceId: string, userId: string): Promise<unknown> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.answerKey;
}

export async function getInstanceParams(instanceId: string, userId: string): Promise<unknown> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.params;
}

/** One combined read for the misconception-feedback hook, which needs
 * both which family generated this instance and its real params. */
export async function getInstanceFamilyIdAndParams(instanceId: string, userId: string): Promise<{ familyId: string; params: unknown }> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return { familyId: row.familyId, params: row.params };
}

export async function getInstanceHintUsed(instanceId: string, userId: string): Promise<boolean> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.hintUsed;
}

export async function getInstanceStudentState(instanceId: string, userId: string): Promise<Record<string, unknown>> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.studentState;
}

/** Server-side only context for the AI remediation prompt (`ai-remediation.ts`)
 * — never the answer key, only the already-public prompt text. */
export async function getInstancePromptDa(instanceId: string, userId: string): Promise<string> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.promptDa;
}
