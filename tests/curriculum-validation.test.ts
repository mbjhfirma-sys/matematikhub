import { test } from "node:test";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessonContentBlocks } from "../src/lib/db/schema";
import {
  validateInteractiveExerciseContent,
  validateKnowledgeCheckOptions,
  validateQuizSetQuestions,
} from "../src/lib/curriculum-pipeline/validate";

// A persistent mathematical regression test, not a one-off script: runs the
// same deterministic validator the curriculum pipeline's publish-gate uses
// against every currently-published lesson's content. A future author (human
// or the pipeline) writing a wrong solutionX, a classification pointing at a
// set that doesn't exist, or a quiz with two "correct" options fails this
// test, not just a manual spot-check.
void test("every published interactive_exercise block passes deterministic content validation", async () => {
  const rows = await db
    .select()
    .from(lessonContentBlocks)
    .where(eq(lessonContentBlocks.publicationStatus, "published"));

  const exerciseRows = rows.filter((r) => r.content.type === "interactive_exercise");
  assert.ok(exerciseRows.length > 0, "expected at least one published interactive_exercise block to check");

  for (const row of exerciseRows) {
    if (row.content.type !== "interactive_exercise") continue;
    const result = validateInteractiveExerciseContent(row.content);
    assert.equal(
      result.valid,
      true,
      `block ${row.id} (${row.content.kind}) failed validation: ${JSON.stringify(result.issues)}`,
    );
  }
});

void test("every published quiz_set block has well-formed questions", async () => {
  const rows = await db
    .select()
    .from(lessonContentBlocks)
    .where(eq(lessonContentBlocks.publicationStatus, "published"));

  const quizRows = rows.filter((r) => r.content.type === "quiz_set");
  for (const row of quizRows) {
    if (row.content.type !== "quiz_set") continue;
    const result = validateQuizSetQuestions(row.content.questions);
    assert.equal(result.valid, true, `block ${row.id} failed validation: ${JSON.stringify(result.issues)}`);
  }
});

void test("every published knowledge_check block has exactly one correct option", async () => {
  const rows = await db
    .select()
    .from(lessonContentBlocks)
    .where(eq(lessonContentBlocks.publicationStatus, "published"));

  const checkRows = rows.filter((r) => r.content.type === "knowledge_check");
  for (const row of checkRows) {
    if (row.content.type !== "knowledge_check") continue;
    const result = validateKnowledgeCheckOptions(row.content.options);
    assert.equal(result.valid, true, `block ${row.id} failed validation: ${JSON.stringify(result.issues)}`);
  }
});
