import { test } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { findResumePoint, isUndefinedTableError, isRequiredStep, getChapterIdForLesson } from "../src/lib/lessons/chapters";
import type { ChapterDetail, AfsnitRow, AfsnitStep } from "../src/lib/lessons/chapters";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";

/**
 * Regression: drizzle-orm 0.45.2's neon-http driver wraps every query
 * failure in its own DrizzleQueryError, which never carries the real
 * Postgres error code itself — only the original error, nested at
 * `.cause`, has it. A chapter-page crash in production (2026-12-14)
 * traced back to this: the "undefined_table" (42P01) tolerance check
 * looked at the wrong object's `.code` and never matched, so the error
 * propagated uncaught instead of being treated as "no practice_rounds
 * table yet".
 */
test("isUndefinedTableError: matches a direct 42P01 code", () => {
  const error = Object.assign(new Error("relation does not exist"), { code: "42P01" });
  assert.equal(isUndefinedTableError(error), true);
});

test("isUndefinedTableError: matches a 42P01 nested at .cause (DrizzleQueryError wrapping)", () => {
  const cause = Object.assign(new Error("relation does not exist"), { code: "42P01" });
  const wrapper = Object.assign(new Error("Failed query: select ..."), { cause });
  assert.equal(isUndefinedTableError(wrapper), true);
});

test("isUndefinedTableError: does not match an unrelated error code, direct or nested", () => {
  const direct = Object.assign(new Error("syntax error"), { code: "42601" });
  assert.equal(isUndefinedTableError(direct), false);

  const cause = Object.assign(new Error("syntax error"), { code: "42601" });
  const wrapper = Object.assign(new Error("Failed query: select ..."), { cause });
  assert.equal(isUndefinedTableError(wrapper), false);
});

test("isUndefinedTableError: does not match a non-Error value", () => {
  assert.equal(isUndefinedTableError("boom"), false);
  assert.equal(isUndefinedTableError(null), false);
});

/**
 * Learning-integrity corrective pass ("UNIFIED STUDENT LEARNING
 * EXPERIENCE" directive §3): chapter resume must land on the student's
 * actual first not-yet-completed step, not always the chapter's first.
 */

// lessonId is a placeholder here — afsnit() below stamps the real one in.
function step(id: string, completed: boolean): AfsnitStep {
  return { id, blockType: "text_explanation", titleDa: null, durationMinutes: null, questionCount: null, videoUrl: null, completed, lessonId: "", content: { type: "text_explanation", bodyDa: "" } };
}

// Stamps every step with the afsnit's own lessonId — correct for every
// solo (non-merged) afsnit here, since all of its steps really do belong
// to that one lesson. A merged-module test builds its AfsnitRow directly
// instead, with each step keeping its own distinct lessonId.
function afsnit(lessonId: string, steps: AfsnitStep[]): AfsnitRow {
  return {
    id: lessonId,
    lessonId,
    catalogueCode: lessonId,
    titleDa: "",
    objectiveDa: "",
    videoCompleted: 0,
    videoTotal: 0,
    quizCompleted: 0,
    quizTotal: 0,
    steps: steps.map((s) => ({ ...s, lessonId })),
    isWrittenPractice: false,
  };
}

function chapterOf(afsnitRows: AfsnitRow[]): Pick<ChapterDetail, "afsnit"> {
  return { afsnit: afsnitRows };
}

void test("findResumePoint: lands on the first incomplete step of the first afsnit with one", () => {
  const chapter = chapterOf([
    afsnit("lesson-1", [step("s1", true), step("s2", true)]),
    afsnit("lesson-2", [step("s3", false), step("s4", false)]),
  ]);
  assert.deepEqual(findResumePoint(chapter), { lessonId: "lesson-2", stepId: "s3" });
});

void test("findResumePoint: an afsnit with a mix of done/not-done steps resumes mid-afsnit", () => {
  const chapter = chapterOf([afsnit("lesson-1", [step("s1", true), step("s2", false), step("s3", false)])]);
  assert.deepEqual(findResumePoint(chapter), { lessonId: "lesson-1", stepId: "s2" });
});

void test("findResumePoint: everything complete resumes on the chapter's own last step", () => {
  const chapter = chapterOf([
    afsnit("lesson-1", [step("s1", true)]),
    afsnit("lesson-2", [step("s2", true), step("s3", true)]),
  ]);
  assert.deepEqual(findResumePoint(chapter), { lessonId: "lesson-2", stepId: "s3" });
});

void test("findResumePoint: an empty chapter (no afsnit) resumes to null", () => {
  assert.equal(findResumePoint(chapterOf([])), null);
});

void test("findResumePoint: an afsnit with zero steps is skipped when everything else is also empty", () => {
  const chapter = chapterOf([afsnit("lesson-1", [])]);
  assert.deepEqual(findResumePoint(chapter), { lessonId: "lesson-1", stepId: null });
});

// Curriculum-composition directive §3: inside a merged learning module,
// resume must land on the STEP's own owning lesson, not the module's
// representative lessonId — otherwise resuming a module would always
// reopen its first member lesson, no matter which member's step is
// actually next.
void test("findResumePoint: inside a merged module, resumes to the actual owning lesson of the next step, not the module's representative lessonId", () => {
  const moduleRow: AfsnitRow = {
    id: "module.pair",
    lessonId: "lesson-a",
    catalogueCode: "lesson-a",
    titleDa: "Module",
    objectiveDa: "",
    videoCompleted: 0,
    videoTotal: 0,
    quizCompleted: 0,
    quizTotal: 0,
    isWrittenPractice: false,
    steps: [
      { ...step("s1", true), lessonId: "lesson-a" },
      { ...step("s2", false), lessonId: "lesson-b" },
    ],
  };
  const chapter = chapterOf([moduleRow]);
  assert.deepEqual(findResumePoint(chapter), { lessonId: "lesson-b", stepId: "s2" });
});

/**
 * UNIFIED LEARNING EXPERIENCE directive §7: "required mathematical
 * practice must contribute to curriculum completion... teaching_explore
 * stays optional... reviewer-only preview never counts." isRequiredStep
 * is the single predicate completionPercent now filters by — pure and
 * DB-free, so each step type's inclusion/exclusion rule is pinned here
 * without a database.
 */
void test("isRequiredStep: a real authored content block is required", () => {
  assert.equal(isRequiredStep(step("s1", false)), true);
});

void test("isRequiredStep: a teaching_explore step is never required", () => {
  const s: AfsnitStep = { ...step("s1", false), blockType: "teaching_explore", content: { type: "teaching_explore", catalogueCode: "HF-MAT-C-01-01" } };
  assert.equal(isRequiredStep(s), false);
});

void test("isRequiredStep: an approved-family generated_practice step (no preview) is required", () => {
  const s: AfsnitStep = {
    ...step("s1", false),
    blockType: "generated_practice",
    content: { type: "generated_practice", catalogueCode: "HF-MAT-C-01-01", familyId: "some-family.v1" },
  };
  assert.equal(isRequiredStep(s), true);
});

void test("isRequiredStep: a reviewer-only preview generated_practice step is never required", () => {
  const s: AfsnitStep = {
    ...step("s1", false),
    blockType: "generated_practice",
    content: { type: "generated_practice", catalogueCode: "HF-MAT-C-01-01", familyId: "some-family.v1", preview: { seed: "x" } },
  };
  assert.equal(isRequiredStep(s), false);
});

/**
 * Student-experience integration correction: the legacy per-lesson routes
 * (redirected into ChapterPlayer) only have a lessonId and need its
 * chapter's id to build the redirect target.
 */
void test("getChapterIdForLesson returns the lesson's own chapterId column", async () => {
  const [lesson] = await db
    .select({ id: lessons.id, chapterId: lessons.chapterId })
    .from(lessons)
    .where(eq(lessons.catalogueCode, "HF-MAT-C-02-01"))
    .limit(1);
  assert.ok(lesson, "expected HF-MAT-C-02-01 to exist");
  assert.ok(lesson.chapterId, "expected HF-MAT-C-02-01 to already belong to a chapter");

  const result = await getChapterIdForLesson(lesson.id);
  assert.equal(result, lesson.chapterId);
});

void test("getChapterIdForLesson returns null for an unknown lesson id", async () => {
  const result = await getChapterIdForLesson("00000000-0000-0000-0000-000000000000");
  assert.equal(result, null);
});
