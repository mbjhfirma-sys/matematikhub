import { eq, and, notInArray, inArray, isNotNull } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  questionVersions,
  practiceSessions,
  practiceSessionQuestions,
  type EquationTransformConfig,
  type ErrorCorrectionConfig,
  type ExpressionSimplifyConfig,
} from "@/lib/db/schema";
import { generateInstance, countGeneratedInstances, MAX_GENERATED_PER_TEMPLATE } from "./generate";

export type ActivityType = "equation_transform" | "error_correction" | "expression_simplify";

// A real discriminated union (not a flat type with a unioned config field)
// so `question.activityType === "error_correction"` narrows `question.config`
// to ErrorCorrectionConfig without a cast at the call site.
export type ClientQuestion =
  | { id: string; promptDa: string; activityType: "equation_transform"; config: EquationTransformConfig }
  | { id: string; promptDa: string; activityType: "error_correction"; config: ErrorCorrectionConfig }
  | { id: string; promptDa: string; activityType: "expression_simplify"; config: ExpressionSimplifyConfig };

export function toClientQuestion(q: {
  id: string;
  promptDa: string;
  activityType: ActivityType;
  config: EquationTransformConfig | ErrorCorrectionConfig | ExpressionSimplifyConfig;
}): ClientQuestion {
  return { id: q.id, promptDa: q.promptDa, activityType: q.activityType, config: q.config } as ClientQuestion;
}

// Demonstrate must stay a pure, independently-gradable check — error_correction
// is Practise-only (inherently scaffolded, shows the flawed solution).
// equation_transform and expression_simplify are both fully self-contained
// (fresh prompt in, objective grade out), so both are fair game for Demonstrate.
// Exported so practice/actions.ts's mid-session advance uses the same
// restriction as session start, not a second copy of the literal.
export const DEMONSTRATE_ACTIVITY_TYPES: readonly ActivityType[] = [
  "equation_transform",
  "expression_simplify",
];

const PRACTISE_TARGET = 5;
// Matches the independent-evidence threshold in src/lib/evidence/recompute.ts
// so a completed Demonstrate session is exactly what "independent" requires.
const DEMONSTRATE_TARGET = 3;

export async function getAllServedQuestionIds(
  userId: string,
  skillId: string,
): Promise<string[]> {
  const rows = await db
    .select({ questionVersionId: practiceSessionQuestions.questionVersionId })
    .from(practiceSessionQuestions)
    .innerJoin(
      practiceSessions,
      eq(practiceSessions.id, practiceSessionQuestions.practiceSessionId),
    )
    .where(and(eq(practiceSessions.userId, userId), eq(practiceSessions.skillId, skillId)));
  return rows.map((r) => r.questionVersionId);
}

/**
 * Question_versions currently sitting "pending" in ANY in-progress session
 * for this user+skill, regardless of mode. Without this, a question reserved
 * (but not yet answered) by a Demonstrate session could still be handed out
 * by Practise — a student can open Demonstrate before finishing Practise,
 * and the two selections don't otherwise know about each other.
 */
async function getPendingElsewhereQuestionIds(userId: string, skillId: string): Promise<string[]> {
  const rows = await db
    .select({ questionVersionId: practiceSessionQuestions.questionVersionId })
    .from(practiceSessionQuestions)
    .innerJoin(
      practiceSessions,
      eq(practiceSessions.id, practiceSessionQuestions.practiceSessionId),
    )
    .where(
      and(
        eq(practiceSessions.userId, userId),
        eq(practiceSessions.skillId, skillId),
        eq(practiceSessionQuestions.status, "pending"),
      ),
    );
  return rows.map((r) => r.questionVersionId);
}

export async function pickNextQuestion(
  skillId: string,
  excludeIds: string[],
  activityTypes?: readonly ActivityType[],
) {
  const conditions = [eq(questionVersions.skillId, skillId), eq(questionVersions.status, "published")];
  if (excludeIds.length > 0) conditions.push(notInArray(questionVersions.id, excludeIds));
  if (activityTypes) conditions.push(inArray(questionVersions.activityType, activityTypes));

  const candidates = await db.select().from(questionVersions).where(and(...conditions));
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Demonstrate mode only: if the hand-authored pool is exhausted and a
 * template exists for this skill, generate a fresh concrete instance rather
 * than reporting exhausted — extends the existing "never repeats" guarantee
 * indefinitely instead of bounding it by how many questions were hand-
 * written. Practise mode never generates — it wants the curated pool its
 * hints are actually written against.
 */
export async function pickOrGenerateForDemonstrate(skillId: string, excludeIds: string[]) {
  const picked = await pickNextQuestion(skillId, excludeIds, DEMONSTRATE_ACTIVITY_TYPES);
  if (picked) return picked;

  const templates = await db
    .select()
    .from(questionVersions)
    .where(
      and(
        eq(questionVersions.skillId, skillId),
        isNotNull(questionVersions.generatorConfig),
        inArray(questionVersions.activityType, DEMONSTRATE_ACTIVITY_TYPES),
      ),
    );
  for (const template of templates) {
    const count = await countGeneratedInstances(template.id);
    if (count < MAX_GENERATED_PER_TEMPLATE) {
      return generateInstance(template);
    }
  }
  return null;
}

export type SessionState = {
  session: typeof practiceSessions.$inferSelect;
  practiceSessionQuestionId: string | null;
  currentQuestion: ClientQuestion | null;
  correctCount: number;
  exhausted: boolean;
  hintTierUsed: number;
};

/**
 * Demonstrate mode must never repeat anything the user has seen in ANY
 * prior session for this skill (Practise included) — "fresh questions" per
 * the brief. Practise mode only excludes what's already answered within
 * the current session (it can reuse across sessions).
 */
export async function exclusionSetFor(
  mode: "practise" | "demonstrate",
  userId: string,
  skillId: string,
  withinSessionIds: string[],
): Promise<string[]> {
  const pendingElsewhere = await getPendingElsewhereQuestionIds(userId, skillId);
  if (mode === "practise") {
    return Array.from(new Set([...withinSessionIds, ...pendingElsewhere]));
  }
  const everServed = await getAllServedQuestionIds(userId, skillId);
  return Array.from(new Set([...everServed, ...withinSessionIds, ...pendingElsewhere]));
}

export async function getOrStartPracticeSession(
  skillId: string,
  userId: string,
  mode: "practise" | "demonstrate",
): Promise<SessionState> {
  let [session] = await db
    .select()
    .from(practiceSessions)
    .where(
      and(
        eq(practiceSessions.userId, userId),
        eq(practiceSessions.skillId, skillId),
        eq(practiceSessions.mode, mode),
        eq(practiceSessions.status, "in_progress"),
      ),
    )
    .limit(1);

  if (!session) {
    [session] = await db
      .insert(practiceSessions)
      .values({
        userId,
        skillId,
        mode,
        targetCorrectCount: mode === "practise" ? PRACTISE_TARGET : DEMONSTRATE_TARGET,
      })
      .returning();
  }

  const answeredRows = await db
    .select()
    .from(practiceSessionQuestions)
    .where(eq(practiceSessionQuestions.practiceSessionId, session.id));

  const correctCount = answeredRows.filter((r) => r.status === "answered_correct").length;
  let pendingRow = answeredRows.find((r) => r.status === "pending");
  let exhausted = false;

  if (!pendingRow && session.status === "in_progress") {
    const withinSessionIds = answeredRows.map((r) => r.questionVersionId);
    const excludeIds = await exclusionSetFor(mode, userId, skillId, withinSessionIds);
    const next =
      mode === "demonstrate"
        ? await pickOrGenerateForDemonstrate(skillId, excludeIds)
        : await pickNextQuestion(skillId, excludeIds);

    if (next) {
      [pendingRow] = await db
        .insert(practiceSessionQuestions)
        .values({
          practiceSessionId: session.id,
          questionVersionId: next.id,
          sequenceNumber: answeredRows.length + 1,
        })
        .returning();
    } else {
      exhausted = true;
    }
  }

  let currentQuestion: ClientQuestion | null = null;
  if (pendingRow) {
    const [q] = await db
      .select()
      .from(questionVersions)
      .where(eq(questionVersions.id, pendingRow.questionVersionId))
      .limit(1);
    if (q) currentQuestion = toClientQuestion(q);
  }

  return {
    session,
    practiceSessionQuestionId: pendingRow?.id ?? null,
    currentQuestion,
    correctCount,
    exhausted,
    hintTierUsed: pendingRow?.hintTierUsed ?? 0,
  };
}
