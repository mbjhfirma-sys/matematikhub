import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema/lessons";
import { exerciseInstances } from "@/lib/db/schema/exercise-generation";
import { listFamilies } from "../exercise-generation/registry";
import { getFamilyApprovalStatus } from "../exercise-generation/family-approval";
import { registerAllFamilies } from "../exercise-generation/families/index";

registerAllFamilies();

/**
 * Udforsk's own session logic (masterplan consolidation directive §11/§12)
 * — deliberately NOT a new mode, a new instance table, or a parallel
 * generation/grading path. An Udforsk activity IS a normal demonstrate-
 * mode exercise instance on a normal lesson; what Udforsk adds is purely
 * the *selection* layer on top: which currently-approved lesson to try
 * next, and "did I already start one I should resume." This is the
 * "one shared mathematical learning architecture" the directive's §1
 * asks for, not an interpretation of it — Mine kurser's own Demonstrate
 * page (`/lessons/[lessonId]/demonstrate`) is the exact same code either
 * entry point renders.
 *
 * Scoped, this pass, to "already-existing, already-approved-eligible
 * mathematics" (§12's own explicit scoping for a first vertical slice) —
 * every topic offered here is drawn from `exercise_family_approvals`
 * with `decision = "approved"`, the real production gate, never a
 * hardcoded list. A family that loses its approval (stale content,
 * withdrawn) silently stops being offered, with no code change needed.
 */
export type UdforskTopic = {
  lessonId: string;
  catalogueCode: string;
  titleDa: string;
  familyId: string;
};

const topicsCache = { value: null as UdforskTopic[] | null, at: 0 };
const CACHE_MS = 60_000; // approvals change rarely; avoid re-querying every render

export async function getUdforskTopics(): Promise<UdforskTopic[]> {
  if (topicsCache.value && Date.now() - topicsCache.at < CACHE_MS) return topicsCache.value;

  const families = listFamilies();
  const approved: { catalogueCode: string; familyId: string }[] = [];
  for (const family of families) {
    const status = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
    if (status === "approved") approved.push({ catalogueCode: family.supportedLessonCodes[0], familyId: family.familyId });
  }
  if (approved.length === 0) {
    topicsCache.value = [];
    topicsCache.at = Date.now();
    return [];
  }

  const rows = await db
    .select({ id: lessons.id, catalogueCode: lessons.catalogueCode, titleDa: lessons.titleDa })
    .from(lessons)
    .where(inArray(lessons.catalogueCode, approved.map((a) => a.catalogueCode)));
  const rowByCode = new Map(rows.map((r) => [r.catalogueCode, r]));

  const topics: UdforskTopic[] = [];
  for (const a of approved) {
    const row = rowByCode.get(a.catalogueCode);
    if (!row) continue; // lesson context names a code with no matching lessons row yet — skip, don't crash
    topics.push({ lessonId: row.id, catalogueCode: a.catalogueCode, titleDa: row.titleDa, familyId: a.familyId });
  }
  topicsCache.value = topics;
  topicsCache.at = Date.now();
  return topics;
}

export function pickRandomTopic(topics: UdforskTopic[], excludeLessonId?: string): UdforskTopic | null {
  const pool = excludeLessonId && topics.length > 1 ? topics.filter((t) => t.lessonId !== excludeLessonId) : topics;
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * "Fortsæt hvor du slap" (§11) — the most recent incomplete demonstrate-
 * mode instance the student has among CURRENTLY-approved Udforsk topics.
 * Deliberately re-checks approval at read time (via `topics`), not just
 * at the moment the instance was created — content that's since gone
 * stale or been withdrawn shouldn't be resumed as if still current.
 */
export async function getActiveUdforskInstance(
  userId: string,
  topics: UdforskTopic[],
): Promise<{ lessonId: string; titleDa: string } | null> {
  if (topics.length === 0) return null;
  const lessonById = new Map(topics.map((t) => [t.lessonId, t]));
  const [active] = await db
    .select({ lessonId: exerciseInstances.lessonId })
    .from(exerciseInstances)
    .where(
      and(
        eq(exerciseInstances.userId, userId),
        eq(exerciseInstances.mode, "demonstrate"),
        eq(exerciseInstances.isComplete, false),
        inArray(exerciseInstances.lessonId, topics.map((t) => t.lessonId)),
      ),
    )
    .orderBy(desc(exerciseInstances.updatedAt))
    .limit(1);
  if (!active) return null;
  const topic = lessonById.get(active.lessonId);
  return topic ? { lessonId: topic.lessonId, titleDa: topic.titleDa } : null;
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Real, derived counts — never fabricated (masterplan §19's own
 * explicit "do not fabricate personalized recommendations, progress
 * percentages or mathematical achievements"). Counts completed
 * demonstrate-mode instances among Udforsk-eligible topics only — a
 * normal lesson's own Demonstrate attempt (reached via Mine kurser, not
 * Udforsk) counts too, which is correct: it's the same underlying
 * activity either way. */
export async function getUdforskStats(userId: string, topics: UdforskTopic[]): Promise<{ today: number; total: number }> {
  if (topics.length === 0) return { today: 0, total: 0 };
  const lessonIds = topics.map((t) => t.lessonId);
  const completed = await db
    .select({ updatedAt: exerciseInstances.updatedAt })
    .from(exerciseInstances)
    .where(
      and(
        eq(exerciseInstances.userId, userId),
        eq(exerciseInstances.mode, "demonstrate"),
        eq(exerciseInstances.isComplete, true),
        inArray(exerciseInstances.lessonId, lessonIds),
      ),
    );
  const since = startOfToday();
  const today = completed.filter((c) => c.updatedAt >= since).length;
  return { today, total: completed.length };
}
