"use server";

import { eq, and, isNotNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills, questionVersions, type EquationTransformAnswerKey } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { generateInstance } from "@/lib/practice/generate";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";

/**
 * A quick, honest self-check — NOT the official grundforløb screening
 * (that's a ~2-hour, school-administered test; see the curriculum
 * research). Reuses A06's real, already-seeded linear_equation generator
 * and validator exactly as Demonstrate mode does, so the questions are
 * genuine curriculum content, not invented for this feature. Deliberately
 * stateless beyond the real question_versions rows generateInstance
 * already creates — no new schema, no practice_sessions row, no claim that
 * progress survives a refresh (it's a two-minute check, not a tracked
 * activity).
 */
export async function generatePlacementQuestion() {
  const user = await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "A06")).limit(1);
  if (!lesson) throw new Error("Øvelsesprøven er ikke tilgængelig endnu.");
  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) throw new Error("Øvelsesprøven er ikke tilgængelig endnu.");

  const [template] = await db
    .select()
    .from(questionVersions)
    .where(and(eq(questionVersions.skillId, skill.id), isNotNull(questionVersions.generatorConfig)))
    .limit(1);
  if (!template) throw new Error("Øvelsesprøven er ikke tilgængelig endnu.");

  const instance = await generateInstance(template, user.id);
  return { questionVersionId: instance.id, promptDa: instance.promptDa };
}

export async function checkPlacementAnswer(input: { questionVersionId: string; latex: string }) {
  await requireUser();

  const [question] = await db
    .select()
    .from(questionVersions)
    .where(eq(questionVersions.id, input.questionVersionId))
    .limit(1);
  if (!question) throw new Error("Spørgsmålet blev ikke fundet.");

  const answerKey = question.answerKey as EquationTransformAnswerKey;
  const { result } = validateLinearEquationStep({
    studentStepLatex: input.latex,
    correctSolutionX: answerKey.solutionX,
  });
  return { isCorrect: result === "correct" };
}
