import { test } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { getChapterIdForLesson } from "../src/lib/lessons/chapters";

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
