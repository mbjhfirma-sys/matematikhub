import { test } from "node:test";
import assert from "node:assert/strict";
import { findResumePoint } from "../src/lib/lessons/chapters";
import type { ChapterDetail, AfsnitRow, AfsnitStep } from "../src/lib/lessons/chapters";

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
