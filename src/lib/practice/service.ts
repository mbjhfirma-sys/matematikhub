import { eq, and, notInArray, inArray, isNotNull } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  questionVersions,
  practiceSessions,
  practiceSessionQuestions,
  type EquationTransformConfig,
  type ErrorCorrectionConfig,
  type ExpressionSimplifyConfig,
  type TangentLineConfig,
  type ModellingTaskConfig,
} from "@/lib/db/schema";
import { generateInstance, countGeneratedInstances, MAX_GENERATED_PER_TEMPLATE } from "./generate";

export type ActivityType =
  | "equation_transform"
  | "error_correction"
  | "expression_simplify"
  | "tangent_line"
  | "modelling_task";

// A real discriminated union (not a flat type with a unioned config field)
// so `question.activityType === "error_correction"` narrows `question.config`
// to ErrorCorrectionConfig without a cast at the call site.
export type ClientQuestion =
  | { id: string; promptDa: string; activityType: "equation_transform"; config: EquationTransformConfig }
  | { id: string; promptDa: string; activityType: "error_correction"; config: ErrorCorrectionConfig }
  | { id: string; promptDa: string; activityType: "expression_simplify"; config: ExpressionSimplifyConfig }
  | { id: string; promptDa: string; activityType: "tangent_line"; config: TangentLineConfig }
  | { id: string; promptDa: string; activityType: "modelling_task"; config: ModellingTaskConfig };

export function toClientQuestion(q: {
  id: string;
  promptDa: string;
  activityType: ActivityType;
  config:
    | EquationTransformConfig
    | ErrorCorrectionConfig
    | ExpressionSimplifyConfig
    | TangentLineConfig
    | ModellingTaskConfig;
}): ClientQuestion {
  return { id: q.id, promptDa: q.promptDa, activityType: q.activityType, config: q.config } as ClientQuestion;
}

// Demonstrate must stay a pure, independently-gradable check — error_correction
// is Practise-only (inherently scaffolded, shows the flawed solution).
// equation_transform, expression_simplify, tangent_line and modelling_task
// are all fully self-contained (fresh prompt in, objective grade out), so
// all four are fair game for Demonstrate. Exported so practice/actions.ts's
// mid-session advance uses the same restriction as session start, not a
// second copy of the literal.
export const DEMONSTRATE_ACTIVITY_TYPES: readonly ActivityType[] = [
  "equation_transform",
  "expression_simplify",
  "tangent_line",
  "modelling_task",
];

// Practise draws from the curated, hand-authored pool for every other
// activity type — its hints are written against those specific questions.
// tangent_line and modelling_task have no such pool by design (the
// generator is the whole point, infinite variants rather than a fixed
// hand-authored set), so they're the activity types allowed to generate on
// demand in Practise too, via pickOrGenerateForPractise below. Scoped
// narrowly and explicitly here rather than generalizing the fallback to
// every activity type — A02/A06's Practise pools must keep reporting
// "exhausted" once used up, not start silently generating fresh instances
// the day their authored bank runs out.
const PRACTISE_GENERATION_ACTIVITY_TYPES: readonly ActivityType[] = ["tangent_line", "modelling_task"];

const PRACTISE_TARGET = 5;
// Matches the independent-evidence threshold in src/lib/evidence/recompute.ts
// so a completed Demonstrate session is exactly what "independent" requires.
const DEMONSTRATE_TARGET = 3;

/** Which runner UI a lesson's practise/demonstrate pages should mount —
 * independent of session state (the exhausted/completed screens have no
 * currentQuestion to read activityType off), so this checks the skill's
 * question bank directly rather than the active session. */
export async function skillHasActivityType(skillId: string, activityType: ActivityType): Promise<boolean> {
  const [row] = await db
    .select({ id: questionVersions.id })
    .from(questionVersions)
    .where(and(eq(questionVersions.skillId, skillId), eq(questionVersions.activityType, activityType)))
    .limit(1);
  return !!row;
}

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
export async function pickOrGenerateForDemonstrate(skillId: string, excludeIds: string[], userId: string) {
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
      return generateInstance(template, userId);
    }
  }
  return null;
}

/**
 * Practise mode's counterpart to pickOrGenerateForDemonstrate — same
 * exhausted-pool-falls-back-to-generation shape, but filtered to
 * PRACTISE_GENERATION_ACTIVITY_TYPES instead of DEMONSTRATE_ACTIVITY_TYPES,
 * and with no exclusion of previously-served questions within the session
 * (Practise's own exclusionSetFor already handles that — see its mode
 * branch). For tangent_line specifically there's no curated pool at all, so
 * this generates from the very first question, every time.
 */
export async function pickOrGenerateForPractise(skillId: string, excludeIds: string[], userId: string) {
  const picked = await pickNextQuestion(skillId, excludeIds);
  if (picked) return picked;

  const templates = await db
    .select()
    .from(questionVersions)
    .where(
      and(
        eq(questionVersions.skillId, skillId),
        isNotNull(questionVersions.generatorConfig),
        inArray(questionVersions.activityType, PRACTISE_GENERATION_ACTIVITY_TYPES),
      ),
    );
  for (const template of templates) {
    const count = await countGeneratedInstances(template.id);
    if (count < MAX_GENERATED_PER_TEMPLATE) {
      return generateInstance(template, userId);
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
        ? await pickOrGenerateForDemonstrate(skillId, excludeIds, userId)
        : await pickOrGenerateForPractise(skillId, excludeIds, userId);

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
