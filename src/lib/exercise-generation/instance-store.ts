import { randomUUID } from "node:crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { exerciseInstances } from "@/lib/db/schema/exercise-generation";
import { lessons, skills } from "@/lib/db/schema/lessons";
import { skillEvidence } from "@/lib/db/schema/evidence";
import { createRng } from "./rng";
import { getFamily, hasFamily } from "./registry";
import { registerAllFamilies } from "./families/index";
import { getLessonContext, getLessonContextOrNull } from "./lesson-contexts";
import { getFamilyApprovalStatus } from "./family-approval";
import { isFamilyEligibleForLesson } from "./family-eligibility";
import { deriveDifficultyLevel } from "@/lib/adaptive/difficulty";
import { getCuratedSequence, curatedFamilyIdForIndex, curatedVariantForIndex, curatedSequenceReplacesLegacyContent } from "@/lib/lessons/curated-sequences";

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
    if (!isFamilyEligibleForLesson(family, catalogueCode)) continue;
    const status = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
    if (status === "approved") return family;
  }
  return null;
}

/**
 * Same safety bar as `pickApprovedFamily` (compatible with this lesson's
 * context AND independently approved), but for a caller that already
 * knows WHICH compatible family it wants — UNIFIED LEARNING EXPERIENCE
 * directive §10's curated sequence, where the slot (not "the first
 * approved match") decides the family. Returns null on any mismatch
 * (not registered, not compatible, not approved) so the caller can fall
 * back rather than ever serving an unreviewed or unrelated family.
 */
async function pickApprovedFamilyById(catalogueCode: string, familyId: string) {
  const context = getLessonContextOrNull(catalogueCode);
  if (!context) return null;
  if (!context.compatibleFamilyIds.includes(familyId)) return null;
  if (!hasFamily(familyId)) return null;
  const family = getFamily(familyId);
  if (!isFamilyEligibleForLesson(family, catalogueCode)) return null;
  const status = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
  return status === "approved" ? family : null;
}

/**
 * How many questions this round has already completed — the index into
 * a curated sequence (directive §10). Counts `exercise_instances` rows
 * already claimed to this round, not the round's own `targetCount`,
 * so it reflects real progress regardless of how the round got there.
 */
async function countCompletedInRound(practiceRoundId: string): Promise<number> {
  const rows = await db
    .select({ isComplete: exerciseInstances.isComplete })
    .from(exerciseInstances)
    .where(eq(exerciseInstances.practiceRoundId, practiceRoundId));
  return rows.filter((r) => r.isComplete).length;
}

/**
 * The familyId a curated sequence's current step should use, for this
 * (catalogueCode, completedCount) — this is the ONE shared source of
 * truth both real instance generation (`resolveFamilyForActiveInstance`
 * below) and the round's own client-facing `currentFamilyId`
 * (practice-round-actions.ts's `toState`) must agree on. They must never
 * resolve this independently: a round whose displayed `currentFamilyId`
 * named a family the server didn't actually end up approving/serving
 * would pick the WRONG widget for whatever instance the student is
 * really answering (confirmed by two pre-existing e2e specs that
 * approve only fraction-meaning.visualize.v1 for HF-MAT-C-02-01 — before
 * this shared resolver, the widget tried to render
 * fraction-meaning.identify-part.v1's UI for an instance that was
 * actually a visualize instance underneath).
 *
 * Null whenever this lesson has no curated sequence at all (the common
 * case, for every lesson besides HF-MAT-C-02-01 today), OR — learning-
 * integrity corrective pass, bug #6 — the sequence isn't FULLY approved
 * yet: it used to fall back PER SLOT, independently, whenever that one
 * slot's own family wasn't approved, while any slot whose family DID
 * happen to be approved served it anyway — a silently inconsistent,
 * partially-honest mix with no signal anywhere that the sequence wasn't
 * really intact. Now, every distinct family the sequence names must be
 * approved before ANY slot is served from it; otherwise this returns
 * null for every slot alike, and callers fall back to their own plain,
 * pre-existing, lesson-wide behavior — never a per-slot substitution.
 *
 * Every distinct family's approval is checked ONCE, in parallel
 * (`Promise.all`, not a sequential loop or a separate pre-check call) —
 * found necessary by actually running the pre-existing, fully-approved
 * e2e spec, not reasoned about in advance: a 6-distinct-family sequence
 * like HF-MAT-C-02-01's, checked one DB round trip at a time (first
 * attempt: sequential loop; second attempt: parallel loop but as a
 * SEPARATE pre-check still followed by its own extra round trip for the
 * slot's own family) measurably regressed real request latency (~0.2-
 * 0.3s baseline to ~1.5-2s, then ~2-3s, confirmed by two live isolated-
 * branch runs with server-side timing logs) and made that spec time out
 * before reaching slot 6, then slot 7, before reliably passing once this
 * version — one parallel round of checks, reused for both the overall
 * usability verdict and the slot's own result — brought it back under
 * budget.
 */
/** Shared by resolveRoundFamilyId and isCuratedSequenceFullyApproved so
 * they never each run their own separate Promise.all for the same
 * catalogueCode within one call — the exact per-slot DB-round-trip
 * regression this file's own history already warns about (see
 * resolveRoundFamilyId's doc comment below). Null whenever the lesson has
 * no curated sequence, or any distinct family it names isn't approved. */
async function resolveCuratedSequenceApprovals(catalogueCode: string) {
  const sequence = getCuratedSequence(catalogueCode);
  if (!sequence) return null;
  const distinctFamilyIds = [...new Set(sequence.map((slot) => slot.familyId))];
  const approvedFamilies = await Promise.all(distinctFamilyIds.map((familyId) => pickApprovedFamilyById(catalogueCode, familyId)));
  if (approvedFamilies.some((family) => family === null)) return null;
  return { distinctFamilyIds, approvedFamilies };
}

export async function resolveRoundFamilyId(catalogueCode: string, completedCount: number): Promise<string | null> {
  const resolved = await resolveCuratedSequenceApprovals(catalogueCode);
  if (!resolved) return null;
  const { distinctFamilyIds, approvedFamilies } = resolved;
  const slotFamilyId = curatedFamilyIdForIndex(catalogueCode, completedCount);
  const slotIndex = slotFamilyId ? distinctFamilyIds.indexOf(slotFamilyId) : -1;
  return slotIndex >= 0 ? (approvedFamilies[slotIndex]?.familyId ?? null) : null;
}

/** Whether EVERY distinct family a curated sequence names is
 * independently approved — the async half of "may this lesson's curated
 * engine replace its legacy content" (the other half, pure config, is
 * curated-sequences.ts's own curatedSequenceReplacesLegacyContent). False
 * whenever the lesson has no curated sequence at all. */
export async function isCuratedSequenceFullyApproved(catalogueCode: string): Promise<boolean> {
  return (await resolveCuratedSequenceApprovals(catalogueCode)) !== null;
}

/**
 * Independent code review finding: a single approved family is not
 * sufficient grounds to replace a lesson's legacy structured_task content
 * — the lesson must be explicitly migrated to a pedagogically-complete
 * curated sequence (curatedSequenceReplacesLegacyContent) AND every
 * distinct family that sequence names must actually be approved
 * (isCuratedSequenceFullyApproved). chapters.ts's composeLessonSteps
 * takes the combined result as a plain boolean so it can stay pure/sync
 * and directly unit-testable; this is the one place both halves combine.
 */
export async function canCuratedSequenceReplaceLegacyContent(catalogueCode: string): Promise<boolean> {
  if (!curatedSequenceReplacesLegacyContent(catalogueCode)) return false;
  return isCuratedSequenceFullyApproved(catalogueCode);
}

/**
 * The family a fresh instance should use for this request, together with
 * the curated slot's own variant hint (if any) — `pickApprovedFamily`'s
 * single lesson-wide choice (no variant hint), UNLESS a round-aware
 * caller is working through a curated sequence (directive §10) that is
 * fully approved (bug #6 — never a partially-approved one), in which
 * case `resolveRoundFamilyId` picks which slot's family to serve next
 * and that same slot's `curatedVariantForIndex` travels with it.
 */
async function resolveFamilyForActiveInstance(catalogueCode: string, practiceRoundId: string | undefined) {
  if (!practiceRoundId || !getCuratedSequence(catalogueCode)) {
    const family = await pickApprovedFamily(catalogueCode);
    return family ? { family, variant: undefined } : null;
  }
  const completedCount = await countCompletedInRound(practiceRoundId);
  const familyId = await resolveRoundFamilyId(catalogueCode, completedCount);
  if (familyId && hasFamily(familyId)) return { family: getFamily(familyId), variant: curatedVariantForIndex(catalogueCode, completedCount) };
  const family = await pickApprovedFamily(catalogueCode);
  return family ? { family, variant: undefined } : null;
}

/**
 * The first registered, lesson-compatible family regardless of approval
 * status — reviewer-preview use only (critical student-facing integration
 * audit item 5: "establish a secure reviewer preview mode"). Never used
 * to decide what a real student is served; `pickApprovedFamily` remains
 * the only gate for that. Shares the exact same matching logic as
 * `pickApprovedFamily`, minus the approval check, so a reviewer previews
 * the same family a student would eventually get once it's approved —
 * never a different one.
 */
export async function pickPreviewableFamily(catalogueCode: string) {
  const context = getLessonContextOrNull(catalogueCode);
  if (!context) return null;
  for (const familyId of context.compatibleFamilyIds) {
    if (!hasFamily(familyId)) continue;
    const family = getFamily(familyId);
    if (!isFamilyEligibleForLesson(family, catalogueCode)) continue;
    return family;
  }
  return null;
}

/** Directive J item 3/4 — the student's current skill evidence for this
 * lesson, projected to a difficulty tier a family's generator can use.
 * Missing skill row (most lessons still don't have one outside HF-MAT-C)
 * or missing evidence (never attempted) both mean "foundational" — the
 * same default `deriveDifficultyLevel` already gives `undefined`. */
async function deriveDifficultyLevelForLesson(userId: string, lessonId: string) {
  const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lessonId)).limit(1);
  if (!skill) return deriveDifficultyLevel(undefined);
  const [evidence] = await db
    .select()
    .from(skillEvidence)
    .where(and(eq(skillEvidence.userId, userId), eq(skillEvidence.skillId, skill.id)))
    .limit(1);
  return deriveDifficultyLevel(evidence);
}

/**
 * Release-gate directive §1 ("previously unfinished exercises are
 * handled intentionally"): an incomplete instance found with no round of
 * its own yet (a true orphan — predates any round, or came from a route
 * that never claims one) becomes this round's own question the moment a
 * round-aware caller touches it, via one conditional UPDATE. An instance
 * that already belongs to SOME round — this one or a different, possibly
 * already-finished one — is never reparented: moving it would retroactively
 * change a round's results after the fact, which directive §2/§3
 * explicitly forbids for a finished round.
 */
async function claimOrphanInstanceForRound(instanceId: string, practiceRoundId: string): Promise<typeof exerciseInstances.$inferSelect> {
  const [claimed] = await db
    .update(exerciseInstances)
    .set({ practiceRoundId })
    .where(and(eq(exerciseInstances.id, instanceId), isNull(exerciseInstances.practiceRoundId)))
    .returning();
  if (claimed) return claimed;
  const [row] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.id, instanceId)).limit(1);
  if (!row) throw new Error(`exercise instance ${instanceId} disappeared while claiming it for a practice round`);
  return row;
}

/**
 * Release-safety preflight §2 — "prevent a previous (typically already-
 * finished) round's active exercise from being silently reused as an
 * uncounted question in a new round." A leftover incomplete instance tied
 * to a DIFFERENT round than the one now being served must never be handed
 * to this round: it would look like "question 1" to the student, but
 * completing it would never increment this round's count (its FK still
 * points at the old round), and if that old round is already finished, the
 * work vanishes entirely — exactly the "uncounted question" the directive
 * names. Closing it out (never reparenting it — directive §1/§2 forbid
 * retroactively changing which round an instance belongs to) frees the
 * one-active-instance-per-(user,lesson,mode) slot so a genuinely fresh
 * instance can be generated for the new round instead.
 */
async function abandonStaleInstanceForNewRound(instanceId: string): Promise<void> {
  await db
    .update(exerciseInstances)
    .set({ isComplete: true, correctCount: 0, totalCount: 0, updatedAt: new Date() })
    .where(and(eq(exerciseInstances.id, instanceId), eq(exerciseInstances.isComplete, false)));
}

export async function getLessonIdByCatalogueCode(catalogueCode: string): Promise<string> {
  const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return lesson.id;
}

/** The reverse lookup — needed by replaceWithFreshInstance below, which
 * only has an exercise_instances row's lessonId on hand and must re-derive
 * the catalogueCode getActiveExerciseInstance itself takes. */
async function getCatalogueCodeByLessonId(lessonId: string): Promise<string> {
  const [lesson] = await db.select({ catalogueCode: lessons.catalogueCode }).from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) throw new Error(`lesson ${lessonId} not found`);
  return lesson.catalogueCode;
}

export async function getActiveExerciseInstance(
  userId: string,
  catalogueCode: string,
  mode: "practise" | "demonstrate" = "practise",
  // Release-gate directive §1 — set only by a round-aware caller
  // (PracticeSession's widgets, via getOrCreateActiveInstance) that has
  // already verified this round belongs to the requesting user. Absent
  // for every other entry point (the standalone /practise page, the
  // Demonstrate page, teaching mode, Exercise Studio preview) — those
  // never claim or create a round-associated instance, which is exactly
  // what keeps their activity from inflating a round's progress.
  practiceRoundId?: string,
): Promise<ActiveInstanceResult> {
  const lessonId = await getLessonIdByCatalogueCode(catalogueCode);

  const context = getLessonContext(catalogueCode);
  const resolved = await resolveFamilyForActiveInstance(catalogueCode, practiceRoundId);
  if (!resolved) return { status: "not_approved", compatibleFamilyIds: [...context.compatibleFamilyIds] };
  const { family, variant } = resolved;

  // Scoped by mode too — a demonstrate-mode request must never resume (or
  // be silently handed) an incomplete PRACTISE instance, since that
  // instance may already have hints/remediation attached to it. Practise
  // and demonstrate each get their own independently-resumable instance
  // per (user, lesson).
  const [existing] = await db
    .select()
    .from(exerciseInstances)
    .where(
      and(
        eq(exerciseInstances.userId, userId),
        eq(exerciseInstances.lessonId, lessonId),
        eq(exerciseInstances.mode, mode),
        eq(exerciseInstances.isComplete, false),
      ),
    )
    .orderBy(desc(exerciseInstances.createdAt))
    .limit(1);
  if (existing) {
    if (practiceRoundId && existing.practiceRoundId === null) {
      if (existing.familyId === family.familyId) {
        return { status: "active", instance: toClient(await claimOrphanInstanceForRound(existing.id, practiceRoundId)) };
      }
      // Directive §10 (curated sequence): an orphan's own family can
      // differ from what THIS round currently needs — e.g. left over
      // from a non-round-aware route (Øv dig, /practice-dynamic) for the
      // same lesson before this round ever claimed anything. Claiming it
      // anyway would hand the student an instance/widget mismatch, so
      // treat it exactly like the "stale instance from a different
      // round" case just below: close it out, then fall through to
      // generate a fresh, correctly-matched instance.
      await abandonStaleInstanceForNewRound(existing.id);
    } else if (practiceRoundId && existing.practiceRoundId !== null && existing.practiceRoundId !== practiceRoundId) {
      // A leftover instance from a different round (release-safety
      // preflight §2) — close it out rather than serve it under this
      // round, then fall through to generate a genuinely fresh one below.
      await abandonStaleInstanceForNewRound(existing.id);
    } else {
      return { status: "active", instance: toClient(existing) };
    }
  }

  // No incomplete instance on file — generate a fresh one. The seed is
  // randomly chosen (not a fixed/reused value) because this is live
  // delivery, not a reproducibility test — but it IS stored, so this exact
  // instance can be regenerated byte-for-byte later for audit/debugging
  // from (familyId, generatorVersion, catalogueCode, seed) alone.
  //
  // Autonomous QA directive §6 ("lightweight runtime validation before
  // delivering each instance... if validation fails, regenerate safely"):
  // a family's own generateParams is already contracted (types.ts) to
  // retry internally and never return invalid params — this is the
  // outer, independent safety net for the case that contract is somehow
  // violated anyway. A fresh seed gets a genuinely different draw (unlike
  // retrying the SAME seed, which would deterministically fail again);
  // bounded to a few attempts, then a controlled error — never a
  // silently-delivered invalid exercise.
  const MAX_GENERATION_ATTEMPTS = 3;
  let seed = "";
  let params: unknown;
  let issues: string[] = [];
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    seed = randomUUID();
    const rng = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
    const difficulty = await deriveDifficultyLevelForLesson(userId, lessonId);
    params = family.generateParams(rng, context, difficulty, variant);
    issues = family.validateParams(params);
    if (issues.length === 0) break;
  }
  if (issues.length > 0) {
    throw new Error(`generated instance failed runtime validation after ${MAX_GENERATION_ATTEMPTS} attempts (generator bug): ${issues.join("; ")}`);
  }

  // Critical integration audit section 8 — guards the read-before-insert
  // race (two concurrent requests, e.g. a double-click or a second
  // browser tab, both seeing "no incomplete instance" above and both
  // trying to insert one). The partial unique index
  // exercise_instances_one_active_per_lesson_mode rejects whichever
  // insert loses; onConflictDoNothing turns that rejection into an empty
  // result instead of a thrown error, and the branch below re-selects the
  // instance that actually won — the identical pattern this codebase
  // already uses for round_attempts (see rounds.ts/service.ts).
  const [inserted] = await db
    .insert(exerciseInstances)
    .values({
      userId,
      lessonId,
      familyId: family.familyId,
      generatorVersion: family.generatorVersion,
      mode,
      seed,
      params,
      promptDa: family.buildPromptDa(params),
      hintsDa: family.buildHintsDa(params),
      explanationDa: family.buildExplanationDa(params),
      answerKey: family.buildAnswerKey(params),
      stage: family.initialStage,
      studentState: {},
      practiceRoundId: practiceRoundId ?? null,
    })
    .onConflictDoNothing()
    .returning();

  if (inserted) return { status: "active", instance: toClient(inserted) };

  const [wonByConcurrentRequest] = await db
    .select()
    .from(exerciseInstances)
    .where(
      and(
        eq(exerciseInstances.userId, userId),
        eq(exerciseInstances.lessonId, lessonId),
        eq(exerciseInstances.mode, mode),
        eq(exerciseInstances.isComplete, false),
      ),
    )
    .orderBy(desc(exerciseInstances.createdAt))
    .limit(1);
  if (!wonByConcurrentRequest) throw new Error(`${catalogueCode}: lost the active-instance insert race but no concurrent instance was found afterward`);
  // The concurrent request that actually won may have inserted without a
  // round id (e.g. a simultaneous /practise visit) — if this caller is
  // round-aware and the winning row is still an orphan, claim it here too,
  // same as the "already existed" branch above.
  if (practiceRoundId && wonByConcurrentRequest.practiceRoundId === null) {
    return { status: "active", instance: toClient(await claimOrphanInstanceForRound(wonByConcurrentRequest.id, practiceRoundId)) };
  }
  // Extremely narrow edge (release-safety preflight §2, symmetric with the
  // "existing" branch above): the concurrent winner belongs to a
  // different round than this request's own. Given a user can only have
  // one OPEN round per lesson (practice_rounds_one_open_per_lesson) and
  // getOwnOpenPracticeRoundForLesson already rejects a finished round
  // before this function is ever called, this should be unreachable in
  // practice — but never silently serve a different round's instance
  // under this one if it somehow happens.
  if (practiceRoundId && wonByConcurrentRequest.practiceRoundId !== null && wonByConcurrentRequest.practiceRoundId !== practiceRoundId) {
    await abandonStaleInstanceForNewRound(wonByConcurrentRequest.id);
    throw new Error(`${catalogueCode}: a concurrent request created an instance for a different practice round — retry`);
  }
  return { status: "active", instance: toClient(wonByConcurrentRequest) };
}

/**
 * Independent code review finding: getOrCreateActiveInstance used to
 * return the SAME unfinished instance even after it had already been
 * answered incorrectly, letting a student retry an endless number of
 * times rather than demonstrating understanding on a fresh, equivalent
 * problem. Called from submitGeneratedSingleAnswer's own incorrect-answer
 * path, once per wrong submission.
 *
 * Preserves the incorrect attempt and its feedback by never deleting or
 * overwriting the old row — only detaching it from its practice round
 * (practiceRoundId: null) and marking it isComplete, the same "no longer
 * active" overloading abandonStaleInstanceForNewRound already relies on
 * elsewhere in this file (isComplete here means "no longer the active
 * instance," not "answered correctly"). That combination is exactly what
 * prevents progression credit: countCompletedInRound only ever counts
 * isComplete rows that are STILL tied to the round in question, so a
 * detached row can never inflate it, and — because resolveFamilyForActiveInstance
 * re-derives the curated slot from completedCount — the fresh instance
 * this function generates necessarily resolves to the exact same family
 * and (for a curated sequence) the same slot the old one was serving,
 * never the next one. It also means the detached row is never re-selected
 * as "the active instance" again (that query always filters
 * isComplete = false), so it can never be answered a second time.
 *
 * Guarded the same way completeInstance guards double-submission — the
 * abandon-and-detach UPDATE only succeeds once (WHERE isComplete = false);
 * a duplicate/racing wrong-answer submission against an instance this
 * function (or a concurrent request) already replaced finds no row to
 * update and returns null rather than generating a second, orphaned
 * replacement no one would ever see.
 *
 * carryForwardWrongAttempts becomes the fresh instance's OWN starting
 * studentState.wrongAttempts (never reset to 0) — the remediation ladder
 * (submitGeneratedSingleAnswer's own "wrongAttempts >= 2" check) tracks
 * consecutive wrong attempts on this skill/slot, which now spans more
 * than one underlying instance row; resetting it on every swap would
 * silently mean misconception/remediation support could never trigger.
 *
 * Returns null (instead of throwing) if the family backing this lesson
 * lost its approval between the old instance's creation and now — an
 * honest "not approved" edge case the caller can treat as "no replacement
 * available," same as getOrCreateActiveInstance's own not_approved status.
 */
export async function replaceWithFreshInstance(
  instanceId: string,
  userId: string,
  carryForwardWrongAttempts: number,
): Promise<ClientExerciseInstance | null> {
  const old = await getOwnInstanceRow(instanceId, userId);

  const abandoned = await db
    .update(exerciseInstances)
    .set({ isComplete: true, practiceRoundId: null, updatedAt: new Date() })
    .where(and(eq(exerciseInstances.id, instanceId), eq(exerciseInstances.isComplete, false)))
    .returning({ id: exerciseInstances.id });
  if (abandoned.length === 0) return null;

  const catalogueCode = await getCatalogueCodeByLessonId(old.lessonId);
  const result = await getActiveExerciseInstance(userId, catalogueCode, old.mode, old.practiceRoundId ?? undefined);
  if (result.status !== "active") return null;

  await updateInstanceState(result.instance.id, userId, { studentState: { wrongAttempts: carryForwardWrongAttempts } });
  return { ...result.instance, studentState: { wrongAttempts: carryForwardWrongAttempts } };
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
): Promise<{ explanationDa: string; lessonId: string; alreadyComplete: boolean }> {
  const row = await getOwnInstanceRow(instanceId, userId);
  // Guarded on isComplete=false (mirrors practice/actions.ts's own
  // status-conditioned UPDATE) so a double-submission — a network retry,
  // a double-click racing two requests — only ever performs the completion
  // side effects once. Without this, recordDemonstrateResult's correct-path
  // counter would increment twice for one real completion, which is exactly
  // the "mastery inflation through repeated submissions" the brief
  // prohibits.
  const updated = await db
    .update(exerciseInstances)
    .set({ isComplete: true, correctCount, totalCount, updatedAt: new Date() })
    .where(and(eq(exerciseInstances.id, instanceId), eq(exerciseInstances.isComplete, false)))
    .returning({ id: exerciseInstances.id });
  return { explanationDa: row.explanationDa, lessonId: row.lessonId, alreadyComplete: updated.length === 0 };
}

export async function getInstanceMode(instanceId: string, userId: string): Promise<"practise" | "demonstrate"> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.mode;
}

export async function getInstanceLessonId(instanceId: string, userId: string): Promise<string> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.lessonId;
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

/** The instance's own persisted stage — the trusted source of "which
 * step is this student actually on," never a client-supplied value (see
 * submitGeneratedTriangleAnswer's own enforcement of this). */
export async function getInstanceStage(instanceId: string, userId: string): Promise<string> {
  const row = await getOwnInstanceRow(instanceId, userId);
  return row.stage;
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
