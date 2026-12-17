import { and, eq, inArray, isNotNull, asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { chapters, lessons, lessonContentBlocks, lessonContentBlockCompletions, practiceRounds, type LessonContentBlockContent } from "@/lib/db/schema";
import { toClientContent, getDynamicActivityStepBlocks, type ClientLessonContentBlockContent } from "@/lib/lessons/content-blocks";
import { findModuleForLessonCode } from "@/lib/lessons/learning-modules";
import { getPracticeRoundSummary } from "@/lib/lessons/practice-round-service";
import { isRequiredStep } from "@/lib/lessons/step-requirements";
import { canCuratedSequenceReplaceLegacyContent } from "@/lib/exercise-generation/instance-store";

export type ChapterListItem = { id: string; category: string; titleDa: string };

/** Reverse of the usual chapter→lessons direction — for a legacy per-lesson
 * route (student-facing integration correction) that only has a lessonId
 * and needs to redirect into that lesson's chapter. A plain column read:
 * `lessons.chapterId` is a direct (nullable) FK, no join needed. */
export async function getChapterIdForLesson(lessonId: string): Promise<string | null> {
  const [row] = await db.select({ chapterId: lessons.chapterId }).from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  return row?.chapterId ?? null;
}

/** For the Courses page — which chapters exist per category, so lessons
 * already grouped into one can be shown as a chapter card instead of in the
 * flat per-category grid. */
export async function getChaptersByCategory(): Promise<ChapterListItem[]> {
  return db
    .select({ id: chapters.id, category: chapters.category, titleDa: chapters.titleDa })
    .from(chapters)
    .orderBy(asc(chapters.sortOrder));
}

// One row per published content block in a lesson's step path — what the
// chapter page's sidebar accordion lists under each Afsnit. Mirrors exactly
// what LessonStepPath renders (same block types, same order), just summarized
// for a list row instead of full content.
export type AfsnitStep = {
  id: string;
  blockType: string;
  titleDa: string | null;
  durationMinutes: number | null;
  questionCount: number | null;
  videoUrl: string | null;
  completed: boolean;
  // Curriculum-composition directive §3: a module's AfsnitRow can combine
  // several manuscript lessons' steps into one list, so each step carries
  // its OWN owning lesson rather than inheriting a single id from its
  // parent AfsnitRow — this is what lets StepBody/markStepRead/notes/
  // discuss keep targeting the real, correct lesson per step even inside
  // a merged module, and is the only reason this field exists (a
  // non-grouped lesson's steps all just repeat its own lessonId, same as
  // before this field existed).
  lessonId: string;
  // Client-safe content (answer keys already stripped, same as
  // getPublishedContentBlocks) — lets the chapter page render and grade the
  // step directly instead of only linking out to /explore.
  content: ClientLessonContentBlockContent;
};

export type AfsnitRow = {
  // Curriculum-composition directive §3: stable identity for this Afsnit
  // *section* — the module's own id when several lessons are grouped
  // together, otherwise the solo lesson's id (so every existing
  // single-lesson chapter is unaffected: `id` and `lessonId` are simply
  // equal there, exactly as `lessonId` alone used to serve both roles).
  id: string;
  // The REPRESENTATIVE lesson for section-level, single-lesson-oriented
  // fields below (isWrittenPractice/catalogueCode) — for a merged module
  // this is its first member lesson; per-step identity lives on
  // AfsnitStep.lessonId instead, which is what the UI actually uses for
  // notes/discuss/grading.
  lessonId: string;
  catalogueCode: string;
  titleDa: string;
  objectiveDa: string;
  videoCompleted: number;
  videoTotal: number;
  quizCompleted: number;
  quizTotal: number;
  steps: AfsnitStep[];
  // Mirrors the lesson overview page's own branch (src/app/(app)/lessons/[lessonId]/page.tsx):
  // written-practice lessons (Q01/Q03-style) only have "respond", never practise/demonstrate.
  // No module lesson is written-practice today; `.some(...)` over members
  // is the honest generalization if one ever were.
  isWrittenPractice: boolean;
};

export type ChapterDetail = {
  id: string;
  category: string;
  titleDa: string;
  descriptionDa: string | null;
  afsnit: AfsnitRow[];
  // Fuldførelse — share of all blocks (any type) the student has completed.
  completionPercent: number;
  // Performance — accuracy across graded blocks only (knowledge_check/quiz_set).
  // null when nothing graded has been attempted yet, distinct from 0% (attempted
  // everything and got none right) — the chapter page shows a neutral state
  // for null rather than implying a 0% score that was never earned.
  performancePercent: number | null;
};

const QUIZ_LIKE_TYPES = new Set(["knowledge_check", "quiz_set"]);

/** Video/quiz counts are real counts of `video` / `knowledge_check`+`quiz_set`
 * content blocks per lesson (Afsnit), not total embedded questions — matches
 * counting path *nodes*, same as the reference's "X/Y Videoer" / "X/Y Quiz". */
/**
 * Release-gate directive §3 ("production compatibility"): code and
 * database migrations deploy on two independently-authorized schedules
 * in this project — a code push can reach production before migration
 * 0031 (which creates `practice_rounds`) is explicitly approved and run
 * there. Until it is, Postgres's own "undefined_table" (42P01) is the
 * ONE expected failure querying a table that doesn't exist yet, and it
 * means exactly what every chapter page already assumed before this
 * column existed: no guided-practice evidence on file. Any other error
 * still propagates — this is not a blanket catch-and-ignore.
 */
/**
 * drizzle-orm wraps every driver-level query failure in its own
 * `DrizzleQueryError`, which never carries the real Postgres error code
 * itself — only the original error, on `.cause`, has it. Check both so
 * this keeps working regardless of which layer the code ends up on.
 */
export function isUndefinedTableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if ("code" in error && (error as { code?: string }).code === "42P01") return true;
  const cause = (error as { cause?: unknown }).cause;
  if (cause instanceof Error && "code" in cause && (cause as { code?: string }).code === "42P01") return true;
  return false;
}

// Moved to its own DB-free module so ChapterPlayer.tsx (a client
// component) can import the rule without pulling `db` into the browser
// bundle — re-exported here unchanged (the import above is the same
// binding) so existing imports from this file (tests/chapters.test.ts
// included) keep working.
export { isRequiredStep };

/**
 * UNIFIED LEARNING EXPERIENCE directive §7: a lesson only counts as
 * "practised" once some round actually REACHED its target — a round the
 * student stopped early (directive §5/§6: "early exit must not grant
 * full completion") must leave this step, and therefore completionPercent
 * below, exactly as not-done as before the student opened it.
 *
 * Reuses getPracticeRoundSummary's own existing fast-path/fallback rather
 * than re-deriving it: a round closed by the current finishPracticeRound
 * always has a frozen resultSnapshot (no extra query), while a legacy
 * round finished before that column existed (resultSnapshot null) is
 * live-recomputed from its real claimed exercise_instances — directive
 * §6's "never delete student history or retroactively fabricate
 * evidence" applies here exactly as it does to the round's own results
 * panel.
 */
async function fetchPractisedLessonIds(userId: string, lessonIds: string[]): Promise<Set<string>> {
  try {
    const rows = await db
      .select()
      .from(practiceRounds)
      .where(and(eq(practiceRounds.userId, userId), inArray(practiceRounds.lessonId, lessonIds), isNotNull(practiceRounds.finishedAt)));
    const practised = new Set<string>();
    for (const row of rows) {
      if (practised.has(row.lessonId)) continue; // already confirmed via an earlier round for this lesson
      const summary = await getPracticeRoundSummary(row);
      if (summary.reachedTarget) practised.add(row.lessonId);
    }
    return practised;
  } catch (error) {
    if (isUndefinedTableError(error)) return new Set();
    throw error;
  }
}

// Student-experience integration correction (2026-12-16): confirmed against
// HF-MAT-C-02-01's real content blocks — a legacy, pre-dynamic-engine lesson
// authored its guided practice as `interactive_exercise`/`kind:
// "structured_task"` blocks (genuinely multi-field: StructuredTaskExercise.tsx
// reads `content.fields`, an array). Once a real curated/dynamic family
// exists for the same lesson, those blocks are redundant with it — the
// curated sequence must REPLACE them, not merely sit appended after them.
const EXPLAIN_PHASE_BLOCK_TYPES = new Set(["video", "text_explanation", "definition", "worked_example", "interactive_explore"]);

function isRedundantStructuredTaskStep(step: AfsnitStep): boolean {
  return step.content.type === "interactive_exercise" && step.content.kind === "structured_task";
}

/** Pure (no DB access) so the suppress/reposition rule is directly
 * unit-testable against fixtures, same as findResumePoint/isRequiredStep
 * above. `dynamicSteps` only ever suppresses `authoredSteps`'
 * `structured_task` blocks when it contains a genuinely live (non-preview)
 * `generated_practice` step AND `mayReplaceLegacyContent` is true — a
 * lesson with no real dynamic family yet (the common case for most of the
 * curriculum today) keeps its authored blocks exactly as before; an
 * ordinary student (who never sees preview content at all) can never lose
 * their only real practice to a reviewer-only preview.
 *
 * `mayReplaceLegacyContent` is computed by the async caller (combining
 * curated-sequences.ts's own curatedSequenceReplacesLegacyContent with
 * instance-store.ts's isCuratedSequenceFullyApproved — see
 * canCuratedSequenceReplaceLegacyContent) and passed in as a plain
 * boolean so this function itself stays pure/sync — independent code
 * review finding: a single approved family alone is not sufficient
 * grounds to replace a lesson's legacy content; even a fully-approved
 * sequence must also be one of the explicitly migrated, pedagogically-
 * complete lessons, not a technical-verification-only slice. When false,
 * the dynamic step still renders (supplementing, never replacing) —
 * exactly today's existing behavior for every other lesson with a single
 * approved family and no curated sequence at all. */
export function composeLessonSteps(authoredSteps: AfsnitStep[], dynamicSteps: AfsnitStep[], mayReplaceLegacyContent: boolean): AfsnitStep[] {
  const hasRealPractice =
    mayReplaceLegacyContent &&
    dynamicSteps.some((s) => s.blockType === "generated_practice" && !(s.content as { preview?: unknown }).preview);
  const steps = hasRealPractice ? authoredSteps.filter((s) => !isRedundantStructuredTaskStep(s)) : authoredSteps;
  if (dynamicSteps.length === 0) return steps;

  let splitIndex = 0;
  while (splitIndex < steps.length && EXPLAIN_PHASE_BLOCK_TYPES.has(steps[splitIndex].blockType)) splitIndex++;
  return [...steps.slice(0, splitIndex), ...dynamicSteps, ...steps.slice(splitIndex)];
}

export async function getChapterWithAfsnit(chapterId: string, userId: string, isReviewerUser = false): Promise<ChapterDetail | null> {
  const [chapter] = await db.select().from(chapters).where(eq(chapters.id, chapterId)).limit(1);
  if (!chapter) return null;

  const chapterLessons = await db
    .select({
      id: lessons.id,
      titleDa: lessons.titleDa,
      objectiveDa: lessons.objectiveDa,
      catalogueCode: lessons.catalogueCode,
      writtenPracticeConfig: lessons.writtenPracticeConfig,
    })
    .from(lessons)
    .where(eq(lessons.chapterId, chapterId))
    .orderBy(asc(lessons.catalogueCode));

  if (chapterLessons.length === 0) {
    return {
      id: chapter.id,
      category: chapter.category,
      titleDa: chapter.titleDa,
      descriptionDa: chapter.descriptionDa,
      afsnit: [],
      completionPercent: 0,
      performancePercent: null,
    };
  }

  const lessonIds = chapterLessons.map((l) => l.id);
  const blocks = await db
    .select({
      id: lessonContentBlocks.id,
      lessonId: lessonContentBlocks.lessonId,
      blockType: lessonContentBlocks.blockType,
      titleDa: lessonContentBlocks.titleDa,
      content: lessonContentBlocks.content,
      sortOrder: lessonContentBlocks.sortOrder,
    })
    .from(lessonContentBlocks)
    .where(and(inArray(lessonContentBlocks.lessonId, lessonIds), eq(lessonContentBlocks.publicationStatus, "published")))
    .orderBy(asc(lessonContentBlocks.sortOrder));

  const blockIds = blocks.map((b) => b.id);
  const completions =
    blockIds.length > 0
      ? await db
          .select({
            blockId: lessonContentBlockCompletions.blockId,
            correctCount: lessonContentBlockCompletions.correctCount,
            totalCount: lessonContentBlockCompletions.totalCount,
          })
          .from(lessonContentBlockCompletions)
          .where(and(eq(lessonContentBlockCompletions.userId, userId), inArray(lessonContentBlockCompletions.blockId, blockIds)))
      : [];
  const completedIds = new Set(completions.map((c) => c.blockId));

  // Learning-integrity directive §2: a generated_practice step's
  // `completed` must reflect real, persisted guided-practice evidence,
  // not a permanent `false` — otherwise findResumePoint keeps sending a
  // student who has already practiced back to that same step forever.
  //
  // Deliberately keyed on a FINISHED practice_rounds row that actually
  // REACHED its target, not merely "at least one completed exercise
  // instance" — an in-progress round (started, not yet finished) must
  // still resume to THIS step, not be skipped past, or reloading
  // mid-round would silently jump the student to a different lesson
  // entirely (caught by the pilot's own e2e coverage: the first completed
  // question already flips instance-level evidence, which would
  // otherwise move resume away from a round the student hasn't
  // finished). One batched query across every lesson in the chapter, not
  // N+1. UNIFIED LEARNING EXPERIENCE directive §7: a required
  // generated_practice step now counts toward completionPercent below
  // exactly once it's genuinely reached — see isRequiredStep.
  const practisedLessonIds = await fetchPractisedLessonIds(userId, lessonIds);

  const perLessonAfsnit: AfsnitRow[] = await Promise.all(
    chapterLessons.map(async (lesson) => {
      const lessonBlocks = blocks.filter((b) => b.lessonId === lesson.id);
      const videoBlocks = lessonBlocks.filter((b) => b.blockType === "video");
      const quizBlocks = lessonBlocks.filter((b) => QUIZ_LIKE_TYPES.has(b.blockType));
      const steps: AfsnitStep[] = lessonBlocks.map((b) => {
        const content = b.content as LessonContentBlockContent;
        return {
          id: b.id,
          blockType: b.blockType,
          titleDa: b.titleDa,
          durationMinutes: content.type === "video" ? content.durationMinutes : null,
          questionCount: content.type === "quiz_set" ? content.questions.length : null,
          videoUrl: content.type === "video" ? content.videoUrl : null,
          completed: completedIds.has(b.id),
          lessonId: lesson.id,
          content: toClientContent(content),
        };
      });

      // Same shared lesson-composition service /explore/page.tsx uses —
      // critical student-facing integration audit section 3: every
      // HF-MAT-C lesson is grouped into a chapter (287/287), so this was
      // the one place dynamic families and teaching activities actually
      // needed to reach a real student. Never counted in videoTotal/
      // quizTotal (those stay real-content-block-only, as always) — but,
      // since the UNIFIED LEARNING EXPERIENCE directive §7 ("required
      // practice counts exactly once toward completion"), a REQUIRED
      // generated_practice step (not teaching_explore, not reviewer
      // preview — see isRequiredStep below) now does count toward
      // completionPercent, exactly once, the same way a real content
      // block always has. "Unlimited practice generation" still can't
      // inflate anything: regenerating/practising further after the
      // round has already reached its target changes nothing here.
      const [dynamicStepBlocks, mayReplaceLegacyContent] = await Promise.all([
        getDynamicActivityStepBlocks(lesson.catalogueCode, isReviewerUser),
        canCuratedSequenceReplaceLegacyContent(lesson.catalogueCode),
      ]);
      const dynamicSteps: AfsnitStep[] = dynamicStepBlocks.map((dynamicBlock) => {
        // Release-safety preflight §2 — "practice evidence cannot mark
        // unrelated Udforsk or preview activities as completed." A lesson
        // can carry BOTH a teaching_explore ("Udforsk") step and a
        // generated_practice step; finishing a practice round must never
        // flip the Udforsk step's own checkmark, and a reviewer-only
        // unapproved-family preview (never persisted, never a real
        // practice_rounds row) must never be shown as completed either.
        const isRealPracticeStep =
          dynamicBlock.blockType === "generated_practice" &&
          !(dynamicBlock.content as { preview?: unknown }).preview;
        return {
          id: dynamicBlock.id,
          blockType: dynamicBlock.blockType,
          titleDa: dynamicBlock.titleDa,
          durationMinutes: null,
          questionCount: null,
          videoUrl: null,
          completed: isRealPracticeStep && practisedLessonIds.has(lesson.id),
          lessonId: lesson.id,
          content: dynamicBlock.content,
        };
      });

      return {
        id: lesson.id,
        lessonId: lesson.id,
        catalogueCode: lesson.catalogueCode,
        titleDa: lesson.titleDa,
        objectiveDa: lesson.objectiveDa,
        videoTotal: videoBlocks.length,
        videoCompleted: videoBlocks.filter((b) => completedIds.has(b.id)).length,
        quizTotal: quizBlocks.length,
        quizCompleted: quizBlocks.filter((b) => completedIds.has(b.id)).length,
        steps: composeLessonSteps(steps, dynamicSteps, mayReplaceLegacyContent),
        isWrittenPractice: lesson.writtenPracticeConfig !== null,
      };
    }),
  );

  // Curriculum-composition directive §3 — merge any lessons that share a
  // configured learning module into one AfsnitRow. Every other lesson's
  // row (the overwhelming majority of the curriculum, today) passes
  // through unchanged.
  const mergedAfsnit = mergeAfsnitRowsByModule(perLessonAfsnit);

  const requiredSteps = mergedAfsnit.flatMap((a) => a.steps).filter(isRequiredStep);
  const completionPercent = requiredSteps.length > 0 ? Math.round((requiredSteps.filter((s) => s.completed).length / requiredSteps.length) * 100) : 0;

  const gradedCompletions = completions.filter((c) => c.totalCount != null && c.totalCount > 0);
  const gradedCorrect = gradedCompletions.reduce((sum, c) => sum + (c.correctCount ?? 0), 0);
  const gradedTotal = gradedCompletions.reduce((sum, c) => sum + (c.totalCount ?? 0), 0);
  const performancePercent = gradedTotal > 0 ? Math.round((gradedCorrect / gradedTotal) * 100) : null;

  return {
    id: chapter.id,
    category: chapter.category,
    titleDa: chapter.titleDa,
    descriptionDa: chapter.descriptionDa,
    afsnit: mergedAfsnit,
    completionPercent,
    performancePercent,
  };
}

/**
 * Learning-integrity corrective pass: the chapter page previously always
 * opened on `afsnit[0]`/its first step, regardless of how much progress
 * the student had already made — reopening a chapter mid-way through
 * dumped them back at the very beginning every time. Pure function (no DB
 * access) so it's directly unit-testable: the first step, in reading
 * order across all afsnit, that isn't completed yet; if every real step
 * is done, the chapter's own last step (so "fuldført" still shows
 * something, rather than silently falling back to the first step again).
 */
export function findResumePoint(chapter: Pick<ChapterDetail, "afsnit">): { lessonId: string; stepId: string | null } | null {
  for (const afsnit of chapter.afsnit) {
    const nextStep = afsnit.steps.find((s) => !s.completed);
    // Curriculum-composition directive §3: resume by the STEP's own
    // lessonId, not the Afsnit's — inside a merged module these can
    // differ, and the step's own id is always the correct one to land on.
    if (nextStep) return { lessonId: nextStep.lessonId, stepId: nextStep.id };
  }
  const last = chapter.afsnit[chapter.afsnit.length - 1];
  const lastStep = last?.steps[last.steps.length - 1];
  if (last) return { lessonId: lastStep?.lessonId ?? last.lessonId, stepId: lastStep?.id ?? null };
  return null;
}

/**
 * Curriculum-composition directive §3 — the pure merge pass: lessons that
 * share a configured learning module (learning-modules.ts) become one
 * AfsnitRow, in the module's own declared lesson order; every other
 * lesson's row passes through exactly as built. No DB access, so this is
 * directly unit-testable on its own (tests/learning-modules.test.ts)
 * without a database.
 *
 * Placement: a merged row appears at the position of the first of its
 * member lessons encountered in `rows` — since `rows` is built from
 * `chapterLessons` ordered by catalogueCode (ascending), and a module's
 * lessons are normally contiguous codes, the merged section lands exactly
 * where its first lesson would have, same as today's ordering.
 */
export function mergeAfsnitRowsByModule(rows: AfsnitRow[]): AfsnitRow[] {
  const merged: AfsnitRow[] = [];
  const consumedModuleIds = new Set<string>();

  for (const row of rows) {
    const lessonModule = findModuleForLessonCode(row.catalogueCode);
    if (!lessonModule) {
      merged.push(row);
      continue;
    }
    if (consumedModuleIds.has(lessonModule.id)) continue; // already emitted at its first member's position
    consumedModuleIds.add(lessonModule.id);

    const members = lessonModule.lessonCodes
      .map((code) => rows.find((r) => r.catalogueCode === code))
      .filter((r): r is AfsnitRow => r !== undefined);
    if (members.length === 0) continue; // none of this module's lessons are in this chapter

    merged.push({
      id: lessonModule.id,
      lessonId: members[0].lessonId,
      catalogueCode: members[0].catalogueCode,
      titleDa: lessonModule.titleDa,
      objectiveDa: lessonModule.objectiveDa,
      videoTotal: members.reduce((sum, m) => sum + m.videoTotal, 0),
      videoCompleted: members.reduce((sum, m) => sum + m.videoCompleted, 0),
      quizTotal: members.reduce((sum, m) => sum + m.quizTotal, 0),
      quizCompleted: members.reduce((sum, m) => sum + m.quizCompleted, 0),
      steps: members.flatMap((m) => m.steps),
      isWrittenPractice: members.some((m) => m.isWrittenPractice),
    });
  }

  return merged;
}

export async function getChapterTitle(chapterId: string): Promise<string | null> {
  const [chapter] = await db.select({ titleDa: chapters.titleDa }).from(chapters).where(eq(chapters.id, chapterId)).limit(1);
  return chapter?.titleDa ?? null;
}
