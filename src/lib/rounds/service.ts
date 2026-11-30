import { and, eq, inArray, notInArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  questionVersions,
  roundAttempts,
  roundAttemptItems,
  questionExposures,
  skills,
  trackLessonMappings,
  users,
  hints,
} from "@/lib/db/schema";

const ROUND_SIZE = 6;
const DIFFICULTY_TARGET: Record<"easy" | "medium" | "hard", number> = { easy: 2, medium: 2, hard: 2 };

export type RoundQuestionItem = {
  attemptItemId: string;
  position: number;
  promptDa: string;
  responseLatex: string | null;
  isCorrect: boolean | null;
  hintTierUsed: number;
};

export type RoundState =
  | { kind: "no_access" }
  | { kind: "insufficient_bank" }
  | {
      kind: "round";
      attemptId: string;
      status: "open" | "submitted";
      items: RoundQuestionItem[];
      passed: boolean | null;
    };

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Fills 2 easy + 2 medium + 2 hard where possible, falls back to whatever's
 * left when a tier is short — "foretrukken fordeling", not a hard
 * requirement, since there's only one question_type in this pilot bank. */
function chooseBalancedSix(candidates: (typeof questionVersions.$inferSelect)[]) {
  const byDifficulty: Record<string, typeof candidates> = { easy: [], medium: [], hard: [] };
  for (const c of candidates) {
    const key = c.difficulty ?? "medium";
    (byDifficulty[key] ??= []).push(c);
  }
  for (const key of Object.keys(byDifficulty)) shuffle(byDifficulty[key]);

  const chosen: typeof candidates = [];
  for (const [tier, target] of Object.entries(DIFFICULTY_TARGET)) {
    chosen.push(...(byDifficulty[tier] ?? []).slice(0, target));
  }
  if (chosen.length < ROUND_SIZE) {
    const chosenIds = new Set(chosen.map((c) => c.id));
    const leftover = shuffle(candidates.filter((c) => !chosenIds.has(c.id)));
    chosen.push(...leftover.slice(0, ROUND_SIZE - chosen.length));
  }
  return shuffle(chosen).slice(0, ROUND_SIZE);
}

async function hasAccess(userId: string, skillId: string): Promise<boolean> {
  const [fullUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!fullUser?.trackId) return false;
  const [skill] = await db.select().from(skills).where(eq(skills.id, skillId)).limit(1);
  if (!skill) return false;
  const [mapping] = await db
    .select({ publicationStatus: trackLessonMappings.publicationStatus })
    .from(trackLessonMappings)
    .where(and(eq(trackLessonMappings.trackId, fullUser.trackId), eq(trackLessonMappings.lessonId, skill.lessonId)))
    .limit(1);
  return mapping?.publicationStatus === "published";
}

async function toRoundState(
  attempt: typeof roundAttempts.$inferSelect,
  items: (typeof roundAttemptItems.$inferSelect)[],
  questionsById: Map<string, typeof questionVersions.$inferSelect>,
): Promise<RoundState> {
  const sorted = [...items].sort((a, b) => a.position - b.position);
  const passed = attempt.status === "submitted" ? sorted.every((i) => i.isCorrect === true) : null;
  return {
    kind: "round",
    attemptId: attempt.id,
    status: attempt.status,
    passed,
    items: sorted.map((i) => ({
      attemptItemId: i.id,
      position: i.position,
      promptDa: questionsById.get(i.questionVersionId)?.promptDa ?? "",
      responseLatex: i.responseLatex,
      isCorrect: i.isCorrect,
      hintTierUsed: i.hintTierUsed,
    })),
  };
}

/**
 * Idempotent: returns the existing open round if one exists (refresh,
 * double-click, second tab all land here), otherwise reserves a fresh one.
 * See round_attempts_one_open_per_skill in the schema for how "only one open
 * round per skill" is enforced even under a concurrent race on this insert.
 */
export async function getOrStartRound(userId: string, skillId: string): Promise<RoundState> {
  if (!(await hasAccess(userId, skillId))) return { kind: "no_access" };

  const [openAttempt] = await db
    .select()
    .from(roundAttempts)
    .where(and(eq(roundAttempts.userId, userId), eq(roundAttempts.skillId, skillId), eq(roundAttempts.status, "open")))
    .limit(1);

  if (openAttempt) {
    const items = await db
      .select()
      .from(roundAttemptItems)
      .where(eq(roundAttemptItems.roundAttemptId, openAttempt.id));
    const questions = await db
      .select()
      .from(questionVersions)
      .where(
        inArray(
          questionVersions.id,
          items.map((i) => i.questionVersionId),
        ),
      );
    return toRoundState(openAttempt, items, new Map(questions.map((q) => [q.id, q])));
  }

  const everSeen = await db
    .select({ questionVersionId: questionExposures.questionVersionId })
    .from(questionExposures)
    .where(eq(questionExposures.userId, userId));
  const seenIds = everSeen.map((r) => r.questionVersionId);

  const candidateConditions = [
    eq(questionVersions.skillId, skillId),
    eq(questionVersions.status, "published"),
    eq(questionVersions.includeInRoundBank, true),
  ];
  if (seenIds.length > 0) candidateConditions.push(notInArray(questionVersions.id, seenIds));

  const candidates = await db
    .select()
    .from(questionVersions)
    .where(and(...candidateConditions));

  if (candidates.length < ROUND_SIZE) return { kind: "insufficient_bank" };

  const chosen = chooseBalancedSix(candidates);

  // Single-statement multi-row inserts — this driver has no multi-statement
  // transaction support (confirmed directly), so true cross-statement
  // atomicity isn't available. Ordering items before exposures means the
  // worst-case partial failure (crash between these two inserts) still
  // can't cause a repeat: future candidate selection excludes BOTH
  // exposures AND anything already sitting in a round_attempt_item for this
  // user, regardless of which insert completed.
  const [attempt] = await db.insert(roundAttempts).values({ userId, skillId }).onConflictDoNothing().returning();

  if (!attempt) {
    // Lost the race to a concurrent request — the unique partial index
    // rejected this insert because one now exists. Return that one instead
    // of erroring (same idempotent-retry spirit as notes.ts).
    const [existing] = await db
      .select()
      .from(roundAttempts)
      .where(and(eq(roundAttempts.userId, userId), eq(roundAttempts.skillId, skillId), eq(roundAttempts.status, "open")))
      .limit(1);
    if (!existing) throw new Error("Kunne ikke starte en ny runde.");
    const items = await db.select().from(roundAttemptItems).where(eq(roundAttemptItems.roundAttemptId, existing.id));
    const questions = await db
      .select()
      .from(questionVersions)
      .where(inArray(questionVersions.id, items.map((i) => i.questionVersionId)));
    return toRoundState(existing, items, new Map(questions.map((q) => [q.id, q])));
  }

  const items = await db
    .insert(roundAttemptItems)
    .values(chosen.map((q, i) => ({ roundAttemptId: attempt.id, questionVersionId: q.id, position: i + 1 })))
    .returning();

  await db
    .insert(questionExposures)
    .values(chosen.map((q) => ({ userId, questionVersionId: q.id })))
    .onConflictDoNothing();

  return toRoundState(attempt, items, new Map(chosen.map((q) => [q.id, q])));
}

/** Whether this skill has a round bank worth linking to at all — used by
 * the lesson index page to only show the "Runde" mode where it's real,
 * rather than linking every lesson to a mode with nothing behind it. */
export async function skillHasRoundBank(skillId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: questionVersions.id })
    .from(questionVersions)
    .where(and(eq(questionVersions.skillId, skillId), eq(questionVersions.includeInRoundBank, true)))
    .limit(1);
  return !!row;
}

export async function getHintForAttemptItem(
  userId: string,
  attemptItemId: string,
  tier: "concept" | "next_step" | "similar_example",
): Promise<{ contentDa: string } | null> {
  const [item] = await db
    .select({ item: roundAttemptItems, attempt: roundAttempts })
    .from(roundAttemptItems)
    .innerJoin(roundAttempts, eq(roundAttempts.id, roundAttemptItems.roundAttemptId))
    .where(and(eq(roundAttemptItems.id, attemptItemId), eq(roundAttempts.userId, userId)))
    .limit(1);
  if (!item) return null;

  const tierRank = { concept: 1, next_step: 2, similar_example: 3 }[tier];
  const newTierUsed = Math.max(item.item.hintTierUsed, tierRank);
  await db.update(roundAttemptItems).set({ hintTierUsed: newTierUsed }).where(eq(roundAttemptItems.id, attemptItemId));

  const [hint] = await db
    .select({ contentDa: hints.contentDa })
    .from(hints)
    .where(and(eq(hints.questionVersionId, item.item.questionVersionId), eq(hints.tier, tier)))
    .limit(1);
  return hint ?? null;
}
