import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeAfsnitRowsByModule } from "../src/lib/lessons/chapters";
import type { AfsnitRow, AfsnitStep } from "../src/lib/lessons/chapters";
import { LEARNING_MODULES, findModuleForLessonCode } from "../src/lib/lessons/learning-modules";

/**
 * Curriculum-composition directive §3 — mergeAfsnitRowsByModule is the
 * pure, DB-free function that turns several manuscript lessons sharing a
 * configured learning module into one AfsnitRow for the chapter player,
 * while every lesson NOT in a module passes through untouched. This is
 * the actual "flexible curriculum composition" extension: no new
 * database table, no parallel curriculum engine, just a grouping pass
 * over the same per-lesson rows getChapterWithAfsnit already built.
 */

function step(id: string, lessonId: string): AfsnitStep {
  return { id, blockType: "text_explanation", titleDa: null, durationMinutes: null, questionCount: null, videoUrl: null, completed: false, lessonId, content: { type: "text_explanation", bodyDa: "" } };
}

function soloRow(lessonId: string, catalogueCode: string, overrides: Partial<AfsnitRow> = {}): AfsnitRow {
  return {
    id: lessonId,
    lessonId,
    catalogueCode,
    titleDa: `Title ${catalogueCode}`,
    objectiveDa: `Objective ${catalogueCode}`,
    videoTotal: 1,
    videoCompleted: 0,
    quizTotal: 1,
    quizCompleted: 0,
    steps: [step(`${lessonId}-v`, lessonId)],
    isWrittenPractice: false,
    ...overrides,
  };
}

void test("mergeAfsnitRowsByModule: a lesson not in any module passes through unchanged", () => {
  const rows = [soloRow("lesson-x", "HF-MAT-C-99-01")];
  assert.deepEqual(mergeAfsnitRowsByModule(rows), rows);
});

void test("mergeAfsnitRowsByModule: the real chapter-11 pilot module merges its 5 lessons into one row, in the module's declared order", () => {
  const pilotModule = LEARNING_MODULES[0];
  assert.ok(pilotModule, "expected the pilot module to be configured");
  const rows = pilotModule.lessonCodes.map((code, i) => soloRow(`lesson-${i}`, code));

  const merged = mergeAfsnitRowsByModule(rows);

  assert.equal(merged.length, 1);
  const row = merged[0];
  assert.equal(row.id, pilotModule.id);
  assert.equal(row.titleDa, pilotModule.titleDa);
  assert.equal(row.objectiveDa, pilotModule.objectiveDa);
  // Representative lessonId/catalogueCode is the first member.
  assert.equal(row.lessonId, "lesson-0");
  assert.equal(row.catalogueCode, pilotModule.lessonCodes[0]);
  // Steps are concatenated in the module's own declared lesson order,
  // each still carrying its own real owning lessonId.
  assert.deepEqual(
    row.steps.map((s) => s.lessonId),
    rows.map((r) => r.lessonId),
  );
  // Totals are summed across every member.
  assert.equal(row.videoTotal, rows.length);
  assert.equal(row.quizTotal, rows.length);
});

void test("mergeAfsnitRowsByModule: a module whose member lessons aren't all in this chapter only merges the ones that are present", () => {
  const pilotModule = LEARNING_MODULES[0];
  const onlyFirstTwo = [soloRow("lesson-0", pilotModule.lessonCodes[0]), soloRow("lesson-1", pilotModule.lessonCodes[1])];
  const merged = mergeAfsnitRowsByModule(onlyFirstTwo);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].steps.length, 2);
});

void test("mergeAfsnitRowsByModule: solo and module-grouped lessons coexist in one chapter, each keeping their own row", () => {
  const pilotModule = LEARNING_MODULES[0];
  const rows = [
    soloRow("solo-before", "HF-MAT-C-00-01"),
    ...pilotModule.lessonCodes.map((code, i) => soloRow(`lesson-${i}`, code)),
    soloRow("solo-after", "HF-MAT-C-99-01"),
  ];
  const merged = mergeAfsnitRowsByModule(rows);
  assert.equal(merged.length, 3);
  assert.equal(merged[0].id, "solo-before");
  assert.equal(merged[1].id, pilotModule.id);
  assert.equal(merged[2].id, "solo-after");
});

void test("findModuleForLessonCode: finds the pilot module for one of its member codes, and null for an unrelated code", () => {
  const pilotModule = LEARNING_MODULES[0];
  assert.equal(findModuleForLessonCode(pilotModule.lessonCodes[0])?.id, pilotModule.id);
  assert.equal(findModuleForLessonCode("HF-MAT-C-00-99"), null);
});
