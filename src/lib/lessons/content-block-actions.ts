"use server";

import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessonContentBlocks, lessonContentBlockCompletions, skills } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import type { InteractiveExerciseAnswer, InteractiveExerciseResult } from "@/lib/lessons/content-blocks";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { validateGraphTaskParameters } from "@/lib/validation/graph-task";
import { correctRelationship, explainTriangleTask, validateTriangleTaskAnswer } from "@/lib/validation/triangle-task";
import { explainStat, validateStatisticsAnswer } from "@/lib/validation/statistics-task";
import { explainProbabilityStat, validateProbabilityAnswer } from "@/lib/validation/probability-task";
import { recordPractiseResult } from "@/lib/evidence/recompute";
import { gradeAnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { isGradedServerBlockType } from "@/lib/lessons/graded-block-types";

// Most lessons have no associated skill yet (skills.lessonId is 1:1, and
// only a handful of lessons have a row at all) — this bridges a lesson's
// graded exercises into the Practice system's own mastery-evidence engine
// when one exists, rather than silently requiring every lesson to have one.
async function getSkillIdForLesson(lessonId: string): Promise<string | null> {
  const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lessonId)).limit(1);
  return skill?.id ?? null;
}

// Learning-integrity directive §3: an ungraded write (correctCount/
// totalCount both null, from markStepRead) must never erase an already-
// recorded graded result, including under two concurrent requests for the
// same (user, block) row — a read-then-write round trip has a race window
// between the two; a single atomic UPSERT does not. When the incoming
// value is null, the SET clause's column reference (unqualified, same
// table) resolves to the pre-conflict row's own existing value, per
// Postgres's own ON CONFLICT DO UPDATE semantics — so a null incoming
// value is a no-op against whatever was already stored, in one statement.
async function upsertCompletion(userId: string, blockId: string, correctCount: number | null, totalCount: number | null) {
  await db
    .insert(lessonContentBlockCompletions)
    .values({ userId, blockId, correctCount, totalCount })
    .onConflictDoUpdate({
      target: [lessonContentBlockCompletions.userId, lessonContentBlockCompletions.blockId],
      set: {
        completedAt: new Date(),
        correctCount: correctCount === null ? sql`${lessonContentBlockCompletions.correctCount}` : correctCount,
        totalCount: totalCount === null ? sql`${lessonContentBlockCompletions.totalCount}` : totalCount,
      },
    });
}

async function getPublishedBlock(blockId: string) {
  const [block] = await db
    .select()
    .from(lessonContentBlocks)
    .where(eq(lessonContentBlocks.id, blockId))
    .limit(1);
  if (!block || block.publicationStatus !== "published") return null;
  return block;
}

// For ungraded steps (reading/video) — the step-path calls this once the
// student advances past the step. Learning-integrity directive §3: a
// graded block type (knowledge_check/quiz_set/interactive_exercise) must
// go through its own dedicated submit action, never through this plain
// "advance past an ungraded step" path — rejected here at the server
// boundary, not just by the client UI's own button-visibility gate.
export async function markStepRead(blockId: string) {
  const user = await requireUser();
  const block = await getPublishedBlock(blockId);
  if (!block) throw new Error("Trinnet findes ikke.");
  if (isGradedServerBlockType(block.blockType)) {
    throw new Error("Dette trin skal besvares, ikke blot markeres som læst.");
  }
  // Release-safety preflight §2 — "unavailable videos do not receive
  // misleading watched credit." A video step with no videoUrl yet shows
  // only the "coming soon" placeholder (VideoOrPlaceholder.tsx); nothing
  // was actually watched, so it must never pick up read/watched credit —
  // enforced here, not just by the client skipping the call.
  if (block.blockType === "video" && block.content.type === "video" && !block.content.videoUrl) {
    throw new Error("Denne video er ikke tilgængelig endnu og kan ikke markeres som set.");
  }
  await upsertCompletion(user.id, blockId, null, null);
}

export async function submitKnowledgeCheckAnswer(blockId: string, selectedOptionId: string) {
  const user = await requireUser();

  const block = await getPublishedBlock(blockId);
  if (!block || block.content.type !== "knowledge_check") {
    throw new Error("Spørgsmålet findes ikke.");
  }

  const selected = block.content.options.find((o) => o.id === selectedOptionId);
  if (!selected) throw new Error("Ugyldigt svar.");

  await upsertCompletion(user.id, blockId, selected.isCorrect ? 1 : 0, 1);

  return { isCorrect: selected.isCorrect, explanationDa: block.content.explanationDa };
}

export async function submitQuizSet(blockId: string, answers: { questionId: string; selectedOptionId: string }[]) {
  const user = await requireUser();

  const block = await getPublishedBlock(blockId);
  if (!block || block.content.type !== "quiz_set") {
    throw new Error("Quizzen findes ikke.");
  }

  const results = block.content.questions.map((question) => {
    const answer = answers.find((a) => a.questionId === question.id);
    const selected = answer ? question.options.find((o) => o.id === answer.selectedOptionId) : undefined;
    return {
      questionId: question.id,
      isCorrect: selected?.isCorrect ?? false,
      explanationDa: question.explanationDa,
    };
  });

  const correctCount = results.filter((r) => r.isCorrect).length;
  await upsertCompletion(user.id, blockId, correctCount, block.content.questions.length);

  return { results, correctCount, totalCount: block.content.questions.length };
}

// Shared by all six interactive_exercise kinds (set_membership, visual_choice,
// card_select, sentence_completion, classification, ordering) — one grading
// entry point, dispatched on answer.kind. Unlike knowledge_check/quiz_set
// (which record a completion on any submit, right or wrong), a completion
// row is only written when the student actually gets it right: opening or
// attempting the exercise must never count as completing it.
export async function submitInteractiveExercise(
  blockId: string,
  answer: InteractiveExerciseAnswer,
): Promise<InteractiveExerciseResult> {
  const user = await requireUser();

  const block = await getPublishedBlock(blockId);
  if (!block || block.content.type !== "interactive_exercise" || block.content.kind !== answer.kind) {
    throw new Error("Øvelsen findes ikke.");
  }
  const content = block.content;

  switch (answer.kind) {
    case "set_membership": {
      if (content.kind !== "set_membership") throw new Error("Øvelsen findes ikke.");
      const isCorrect = answer.selectedSetId === content.correctSetId;
      if (isCorrect) await upsertCompletion(user.id, blockId, 1, 1);
      return { kind: "set_membership", isCorrect, explanationDa: content.explanationDa };
    }

    case "visual_choice": {
      if (content.kind !== "visual_choice") throw new Error("Øvelsen findes ikke.");
      const selected = content.options.find((o) => o.id === answer.selectedOptionId);
      if (!selected) throw new Error("Ugyldigt svar.");
      if (selected.isCorrect) await upsertCompletion(user.id, blockId, 1, 1);
      return {
        kind: "visual_choice",
        isCorrect: selected.isCorrect,
        explanationDa: content.explanationsDa[selected.id] ?? "",
      };
    }

    case "card_select": {
      if (content.kind !== "card_select") throw new Error("Øvelsen findes ikke.");
      const isCorrect = answer.selectedCardId === content.correctCardId;
      if (isCorrect) await upsertCompletion(user.id, blockId, 1, 1);
      return { kind: "card_select", isCorrect, explanationDa: content.explanationDa };
    }

    case "sentence_completion": {
      if (content.kind !== "sentence_completion") throw new Error("Øvelsen findes ikke.");
      const perSentence: Record<string, { isCorrect: boolean; explanationDa: string }> = {};
      let allCorrect = true;
      for (const sentence of content.sentences) {
        const chosenOptionId = answer.selections[sentence.id];
        const chosen = sentence.options.find((o) => o.id === chosenOptionId);
        const isCorrect = chosen?.isCorrect ?? false;
        perSentence[sentence.id] = { isCorrect, explanationDa: sentence.explanationDa };
        if (!isCorrect) allCorrect = false;
      }
      if (allCorrect) await upsertCompletion(user.id, blockId, content.sentences.length, content.sentences.length);
      return { kind: "sentence_completion", isCorrect: allCorrect, perSentence };
    }

    case "classification": {
      if (content.kind !== "classification") throw new Error("Øvelsen findes ikke.");
      const perItem: Record<string, { isCorrect: boolean; explanationDa: string }> = {};
      let allCorrect = true;
      for (const item of content.items) {
        const isCorrect = answer.selections[item.id] === item.correctSetId;
        perItem[item.id] = { isCorrect, explanationDa: item.explanationDa };
        if (!isCorrect) allCorrect = false;
      }
      if (allCorrect) await upsertCompletion(user.id, blockId, content.items.length, content.items.length);
      return { kind: "classification", isCorrect: allCorrect, perItem };
    }

    case "ordering": {
      if (content.kind !== "ordering") throw new Error("Øvelsen findes ikke.");
      const isCorrect =
        answer.order.length === content.correctOrder.length &&
        answer.order.every((id, i) => id === content.correctOrder[i]);
      if (isCorrect) await upsertCompletion(user.id, blockId, 1, 1);
      return { kind: "ordering", isCorrect, explanationDa: content.explanationDa };
    }

    // Reuses the Practice system's own step validator (src/lib/validation/
    // linear-equations.ts) rather than a lesson-local reimplementation — it's
    // already real, tested, and in production for Practice/mock-exam/
    // written-practice. Each submitted line is graded independently against
    // the equation's true solution (not against the previous line), so no
    // per-line history needs to be persisted server-side.
    case "equation_steps": {
      if (content.kind !== "equation_steps") throw new Error("Øvelsen findes ikke.");
      const outcome = validateLinearEquationStep({
        studentStepLatex: answer.stepLatex,
        correctSolutionX: content.solutionX,
      });
      const isComplete = outcome.result === "correct";
      if (isComplete) {
        await upsertCompletion(user.id, blockId, 1, 1);
        // A lesson-embedded exercise is Practise-mode evidence at best — it
        // can carry hints (unlike the Practice system's own Demonstrate
        // mode) and isn't drawn from multiple generated forms, so it feeds
        // the same "demonstrated_supported" ceiling recordPractiseResult
        // already enforces, never "demonstrated_independent".
        const skillId = await getSkillIdForLesson(block.lessonId);
        if (skillId) await recordPractiseResult(user.id, skillId, answer.hintUsed);
      }
      return {
        kind: "equation_steps",
        result: outcome.result,
        detailDa: outcome.detailDa,
        isComplete,
        explanationDa: isComplete ? content.explanationDa : undefined,
      };
    }

    // Generic over the 8 answer-field kinds from the supplied curriculum
    // package (src/lib/curriculum-pipeline/answer-kinds.ts) — a task with
    // even one rubric field can never auto-complete here, by design
    // (gradeAnswerField always marks rubric fields needsHumanReview, never
    // correct), matching the package's own "never silently mark free text
    // or constructions correct" rule.
    case "structured_task": {
      if (content.kind !== "structured_task") throw new Error("Øvelsen findes ikke.");
      if (answer.values.length !== content.fields.length) throw new Error("Ugyldigt svar.");
      const perField = content.fields.map((f, i) => gradeAnswerField(f.field, answer.values[i]));
      const isComplete = perField.every((outcome) => outcome.correct);
      if (isComplete) {
        await upsertCompletion(user.id, blockId, perField.length, perField.length);
        const skillId = await getSkillIdForLesson(block.lessonId);
        if (skillId) await recordPractiseResult(user.id, skillId, answer.hintUsed);
      }
      return {
        kind: "structured_task",
        perField,
        isComplete,
        explanationDa: isComplete ? content.explanationDa : undefined,
      };
    }

    // The student manipulated GeoGebra sliders client-side; the resulting
    // parameter values are re-checked here by substitution
    // (validateGraphTaskParameters), not trusted as a client-reported
    // boolean — see that function's own comment on why this task shape
    // specifically allows a real server-side check.
    case "graph_task": {
      if (content.kind !== "graph_task") throw new Error("Øvelsen findes ikke.");
      const isComplete = validateGraphTaskParameters(content.functionTemplate, answer.parameterValues, content.targetPoints);
      if (isComplete) {
        await upsertCompletion(user.id, blockId, 1, 1);
        const skillId = await getSkillIdForLesson(block.lessonId);
        if (skillId) await recordPractiseResult(user.id, skillId, answer.hintUsed);
      }
      return {
        kind: "graph_task",
        isComplete,
        explanationDa: isComplete ? content.explanationDa : undefined,
      };
    }

    // Three independent sub-steps, graded one at a time — each re-derives
    // its own correct answer from the stored givens (never a separately
    // authored/stored key), via src/lib/validation/triangle-task.ts, so a
    // step's correct answer can never drift from the scenario the student
    // was actually shown. Only the final "calculate" step can complete the
    // exercise; "identify"/"relationship" passing just advances the UI.
    case "triangle_task": {
      if (content.kind !== "triangle_task") throw new Error("Øvelsen findes ikke.");
      const givens = {
        rightAngleVertex: content.rightAngleVertex,
        givenAngleVertex: content.givenAngleVertex,
        givenAngleDegrees: content.givenAngleDegrees,
        knownSideRole: content.knownSideRole,
        knownSideValue: content.knownSideValue,
        unknownSideRole: content.unknownSideRole,
      };

      let isCorrect: boolean;
      if (answer.step === "identify") {
        isCorrect = answer.value === givens.unknownSideRole;
      } else if (answer.step === "relationship") {
        isCorrect = answer.value === correctRelationship(givens.knownSideRole, givens.unknownSideRole);
      } else {
        const numeric = parseFloat(answer.value.replace(",", "."));
        isCorrect = validateTriangleTaskAnswer(givens, numeric);
      }

      const isComplete = answer.step === "calculate" && isCorrect;
      if (isComplete) {
        await upsertCompletion(user.id, blockId, 1, 1);
        const skillId = await getSkillIdForLesson(block.lessonId);
        if (skillId) await recordPractiseResult(user.id, skillId, answer.hintUsed);
      }
      return {
        kind: "triangle_task",
        step: answer.step,
        isCorrect,
        isComplete,
        explanationDa: isComplete ? explainTriangleTask(givens) : undefined,
      };
    }

    // One sub-step per entry in content.askFor, graded independently and
    // stateless (same as triangle_task): isComplete only when this
    // submission was for the sequence's own last key and was correct.
    case "statistics_task": {
      if (content.kind !== "statistics_task") throw new Error("Øvelsen findes ikke.");
      const numeric = parseFloat(answer.value.replace(",", "."));
      const isCorrect = validateStatisticsAnswer(content.dataset, answer.step, numeric);
      const isLastStep = content.askFor[content.askFor.length - 1] === answer.step;
      const isComplete = isLastStep && isCorrect;
      if (isComplete) {
        await upsertCompletion(user.id, blockId, 1, 1);
        const skillId = await getSkillIdForLesson(block.lessonId);
        if (skillId) await recordPractiseResult(user.id, skillId, answer.hintUsed);
      }
      return {
        kind: "statistics_task",
        step: answer.step,
        isCorrect,
        isComplete,
        explanationDa: isComplete ? explainStat(content.dataset, answer.step) : undefined,
      };
    }

    // Same stateless pattern as statistics_task — the trial sequence is
    // fixed/authored (never a per-request random draw), so the correct
    // frequency/theoretical value is always re-derivable from it.
    case "probability_task": {
      if (content.kind !== "probability_task") throw new Error("Øvelsen findes ikke.");
      const givens = {
        trials: content.trials,
        successLabel: content.successLabel,
        theoreticalProbability: content.theoreticalProbability,
      };
      const numeric = parseFloat(answer.value.replace(",", "."));
      const isCorrect = validateProbabilityAnswer(givens, answer.step, numeric);
      const isLastStep = content.askFor[content.askFor.length - 1] === answer.step;
      const isComplete = isLastStep && isCorrect;
      if (isComplete) {
        await upsertCompletion(user.id, blockId, 1, 1);
        const skillId = await getSkillIdForLesson(block.lessonId);
        if (skillId) await recordPractiseResult(user.id, skillId, answer.hintUsed);
      }
      return {
        kind: "probability_task",
        step: answer.step,
        isCorrect,
        isComplete,
        explanationDa: isComplete ? explainProbabilityStat(givens, answer.step, content.successLabelDa) : undefined,
      };
    }
  }
}
