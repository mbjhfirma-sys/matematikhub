import { randomUUID } from "node:crypto";
import { and, eq, asc, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  lessonContentBlocks,
  lessonContentBlockCompletions,
  type LessonContentBlockContent,
  type NumberSetOption,
} from "@/lib/db/schema";
import type { ValidationResult } from "@/lib/validation/linear-equations";
import type { AnswerField, GradeOutcome } from "@/lib/curriculum-pipeline/answer-kinds";

// Strips every answer-key field (expected/numerator/accepted/nested
// `expected` arrays) down to just enough shape to pick the right input
// widget per field — a recursive structure (ordered_list/unordered_set wrap
// further fields) needs a recursive stripped form, not a flat kind list.
export type ClientAnswerField =
  | { kind: Exclude<AnswerField["kind"], "ordered_list" | "unordered_set"> }
  | { kind: "ordered_list" | "unordered_set"; items: ClientAnswerField[] };

export function stripAnswerField(field: AnswerField): ClientAnswerField {
  if (field.kind === "ordered_list" || field.kind === "unordered_set") {
    return { kind: field.kind, items: field.expected.map(stripAnswerField) };
  }
  return { kind: field.kind };
}

// The client never sees which option/set/order is correct, nor any
// per-answer explanation (that could itself leak the answer) — same
// reasoning as stripping solutionX from EquationTransformAnswerKey before it
// reaches the browser. Grading happens server-side in content-block-actions.ts.
export type ClientInteractiveExerciseContent =
  | {
      type: "interactive_exercise";
      kind: "set_membership";
      promptDa: string;
      numberLabel: string;
      sets: NumberSetOption[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "visual_choice";
      promptDa: string;
      discoveryDa: string;
      options: { id: string; textDa: string }[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "card_select";
      promptDa: string;
      numberLabel: string;
      cards: NumberSetOption[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "sentence_completion";
      promptDa: string;
      sentences: { id: string; prefixDa: string; suffixDa: string; options: { id: string; textDa: string }[] }[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "classification";
      promptDa: string;
      items: { id: string; labelDa: string }[];
      sets: NumberSetOption[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "ordering";
      promptDa: string;
      items: NumberSetOption[];
      initialOrder: string[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "equation_steps";
      promptDa: string;
      startEquationLatex: string;
      hintDa: string;
      // solutionX and explanationDa deliberately withheld — same boundary.
    }
  | {
      type: "interactive_exercise";
      kind: "structured_task";
      componentKey: string;
      promptDa: string;
      fields: { label: string; field: ClientAnswerField }[];
      hintsDa: string[];
      // explanationDa deliberately withheld — same boundary.
    }
  | {
      type: "interactive_exercise";
      kind: "graph_task";
      promptDa: string;
      functionTemplate: string;
      parameters: { name: string; min: number; max: number; step: number }[];
      targetPoints: { x: number; y: number }[];
      viewBounds?: [xMin: number, xMax: number, yMin: number, yMax: number];
      hintDa: string;
      // explanationDa deliberately withheld — same boundary. Nothing else
      // here is a hidden answer key (targetPoints are the prompt's own
      // given information, not a secret), so nothing else needs stripping.
    }
  | {
      type: "interactive_exercise";
      kind: "triangle_task";
      promptDa: string;
      rightAngleVertex: "A" | "B" | "C";
      givenAngleVertex: "A" | "B" | "C";
      givenAngleDegrees: number;
      knownSideRole: "hypotenuse" | "opposite" | "adjacent";
      knownSideValue: number;
      unknownSideRole: "hypotenuse" | "opposite" | "adjacent";
      hintDa: string;
      // Nothing withheld here at all (unlike every other kind above): there
      // is no separate explanationDa/answer-key field in the server shape
      // to strip in the first place — the unknown length is never stored,
      // only derived, so the client content is already identical to the
      // server content. See triangle-task.ts's own comment on why that's
      // safe (the givens determine the triangle the same way graph_task's
      // targetPoints determine its correct a/b).
    }
  | {
      type: "interactive_exercise";
      kind: "statistics_task";
      promptDa: string;
      dataset: number[];
      askFor: ("mean" | "median" | "q1" | "q3" | "range" | "iqr")[];
      hintDa: string;
      // Same reasoning as triangle_task — dataset/askFor are the prompt's
      // own given information (shown directly in the dot-plot), and every
      // statistic is re-derived from them rather than stored, so there is
      // nothing left to strip.
    }
  | {
      type: "interactive_exercise";
      kind: "probability_task";
      promptDa: string;
      trials: string[];
      successLabel: string;
      successLabelDa: string;
      theoreticalProbability: number;
      askFor: ("frequency" | "theoretical")[];
      hintDa: string;
      // Same reasoning as triangle_task/statistics_task — trials and
      // theoreticalProbability are the prompt's own given information
      // (the simulated trial sequence and the model's stated assumption),
      // not a hidden answer, so nothing here needs stripping.
    };

export type ClientLessonContentBlockContent =
  | Exclude<LessonContentBlockContent, { type: "knowledge_check" } | { type: "quiz_set" } | { type: "interactive_exercise" }>
  | {
      type: "knowledge_check";
      promptDa: string;
      options: { id: string; textDa: string }[];
    }
  | {
      type: "quiz_set";
      questions: { id: string; promptDa: string; options: { id: string; textDa: string }[] }[];
    }
  | ClientInteractiveExerciseContent
  // Synthesized server-side (explore/page.tsx), never stored in
  // lesson_content_blocks — appended to the real block list only when an
  // approved dynamic family exists for the lesson, so the runtime-generated
  // exercise appears as a natural step in the lesson flow rather than only
  // through the separate /practice-dynamic preview route.
  //
  // `preview`, when present, means NO family is actually approved yet —
  // this step was added only because the signed-in user is an authorized
  // reviewer (checked server-side before this block is ever synthesized),
  // and renders a stateless, non-persisted instance (the exact mechanism
  // Exercise Studio already uses) instead of a real one, so it can never
  // write mastery evidence or appear to an ordinary student.
  | { type: "generated_practice"; catalogueCode: string; familyId: string; preview?: { seed: string } }
  // Same synthesis pattern as generated_practice, but for a TEACHING-mode
  // activity (student freely manipulates parameters, sees relationships,
  // gets a natural explanation) rather than an assessed one — inserted
  // BEFORE the assessment step when both exist for a lesson, so "explore
  // the concept" always precedes "now answer independently" (master
  // prompt's own "separate teaching mode from assessment mode"). Not
  // gated on family approval the way generated_practice is: there is no
  // family/answer key here to approve, no mastery evidence is ever
  // recorded for it — it's new, not-yet-human-reviewed educational
  // content, same as any other content block before publication.
  | { type: "teaching_explore"; catalogueCode: string };

// Answers the client submits for grading, and the (also answer-free until
// graded) result content-block-actions.ts's submitInteractiveExercise sends
// back — one pair of shapes per exercise kind, sharing the same envelope so
// every exercise reports through the same onGraded(GradedResult) callback.
export type InteractiveExerciseAnswer =
  | { kind: "set_membership"; selectedSetId: string }
  | { kind: "visual_choice"; selectedOptionId: string }
  | { kind: "card_select"; selectedCardId: string }
  | { kind: "sentence_completion"; selections: Record<string, string> }
  | { kind: "classification"; selections: Record<string, string> }
  | { kind: "ordering"; order: string[] }
  // One line of the student's working, submitted and graded independently
  // each time (not relative to the previous line) — see
  // validateLinearEquationStep, which classifies a line against the
  // equation's true solution directly. hintUsed carries whether the student
  // ever opened this exercise's hint, for the skill-evidence bridge (see
  // content-block-actions.ts) — mirrors the Practice system's own
  // hintUsedFlag rather than silently dropping that signal.
  | { kind: "equation_steps"; stepLatex: string; hintUsed: boolean }
  // One value per entry in content.fields, same order — each graded by
  // gradeAnswerField against that field's own kind (see
  // content-block-actions.ts). Shape of each value depends on the field's
  // kind: a string for rational/decimal/expression/categorical, "lhs=rhs"
  // for equation, an array of values for ordered_list/unordered_set.
  | { kind: "structured_task"; values: unknown[]; hintUsed: boolean }
  // The student's current slider/parameter values, read from the live
  // GeoGebra applet client-side and re-verified server-side by substitution
  // (src/lib/validation/graph-task.ts) — not trusted as a client-reported
  // boolean the way runGeoGebraChecks necessarily has to be for tasks that
  // can't be reduced to a parameter substitution check.
  | { kind: "graph_task"; parameterValues: Record<string, number>; hintUsed: boolean }
  // Three independent sub-steps (identify the unknown side's role, pick the
  // trig relationship, calculate the length) submitted one at a time, each
  // graded and revealed in order — `step` says which one this answer is
  // for, `value` is that step's own answer encoded as a string ("opposite"
  // /"adjacent"/"hypotenuse" for identify, "sin"/"cos"/"tan" for
  // relationship, a plain decimal string for calculate).
  | { kind: "triangle_task"; step: "identify" | "relationship" | "calculate"; value: string; hintUsed: boolean }
  // One sub-step per entry in content.askFor, submitted and graded in
  // order (same shape family as triangle_task) — `step` is the statistic
  // key itself (mean/median/q1/q3/range/iqr) rather than a fixed 3-name
  // union, since statistics_task's step sequence varies per instance.
  | { kind: "statistics_task"; step: "mean" | "median" | "q1" | "q3" | "range" | "iqr"; value: string; hintUsed: boolean }
  | { kind: "probability_task"; step: "frequency" | "theoretical"; value: string; hintUsed: boolean };

export type InteractiveExerciseResult =
  | { kind: "set_membership"; isCorrect: boolean; explanationDa: string }
  | { kind: "visual_choice"; isCorrect: boolean; explanationDa: string }
  | { kind: "card_select"; isCorrect: boolean; explanationDa: string }
  | { kind: "sentence_completion"; isCorrect: boolean; perSentence: Record<string, { isCorrect: boolean; explanationDa: string }> }
  | { kind: "classification"; isCorrect: boolean; perItem: Record<string, { isCorrect: boolean; explanationDa: string }> }
  | { kind: "ordering"; isCorrect: boolean; explanationDa: string }
  // result keeps validateLinearEquationStep's full classification (not
  // collapsed to a boolean) so the UI can tell "wrong equation" apart from
  // "right equation, not solved yet" apart from "arithmetic slip" — exactly
  // Part 7.4's "method checked separately from the final answer." isComplete
  // (not result === "correct") is what the exercise's own completion is
  // gated on, kept explicit so a future result variant can't silently change
  // completion semantics.
  | { kind: "equation_steps"; result: ValidationResult; detailDa: string; isComplete: boolean; explanationDa?: string }
  // isComplete is true only when every field graded correct AND none
  // needed human review (a rubric field never completes a structured_task
  // on its own — see gradeAnswerField's own rule).
  | { kind: "structured_task"; perField: GradeOutcome[]; isComplete: boolean; explanationDa?: string }
  | { kind: "graph_task"; isComplete: boolean; explanationDa?: string }
  // isComplete is only ever true for step "calculate" (the final step) —
  // isCorrect tells the *current* step's own result so the UI can advance
  // or show per-step feedback; explanationDa (generated, not stored —
  // see triangle-task.ts's explainTriangleTask) only ever arrives alongside
  // isComplete.
  | { kind: "triangle_task"; step: "identify" | "relationship" | "calculate"; isCorrect: boolean; isComplete: boolean; explanationDa?: string }
  // isComplete is true only when this submission was for the *last* key in
  // content.askFor and it was correct — stateless, same as triangle_task:
  // nothing server-side needs to remember which earlier steps already
  // passed, since the client only ever asks for the next one once the
  // previous one succeeded.
  | {
      kind: "statistics_task";
      step: "mean" | "median" | "q1" | "q3" | "range" | "iqr";
      isCorrect: boolean;
      isComplete: boolean;
      explanationDa?: string;
    }
  | { kind: "probability_task"; step: "frequency" | "theoretical"; isCorrect: boolean; isComplete: boolean; explanationDa?: string };

export type ClientLessonContentBlock = {
  id: string;
  blockType: string;
  titleDa: string | null;
  content: ClientLessonContentBlockContent;
};

export function toClientContent(content: LessonContentBlockContent): ClientLessonContentBlockContent {
  if (content.type === "knowledge_check") {
    return {
      type: "knowledge_check",
      promptDa: content.promptDa,
      options: content.options.map((o) => ({ id: o.id, textDa: o.textDa })),
    };
  }
  if (content.type === "quiz_set") {
    return {
      type: "quiz_set",
      questions: content.questions.map((q) => ({
        id: q.id,
        promptDa: q.promptDa,
        options: q.options.map((o) => ({ id: o.id, textDa: o.textDa })),
      })),
    };
  }
  if (content.type === "interactive_exercise") {
    switch (content.kind) {
      case "set_membership":
        return {
          type: "interactive_exercise",
          kind: "set_membership",
          promptDa: content.promptDa,
          numberLabel: content.numberLabel,
          sets: content.sets,
          hintDa: content.hintDa,
        };
      case "visual_choice":
        return {
          type: "interactive_exercise",
          kind: "visual_choice",
          promptDa: content.promptDa,
          discoveryDa: content.discoveryDa,
          options: content.options.map((o) => ({ id: o.id, textDa: o.textDa })),
          hintDa: content.hintDa,
        };
      case "card_select":
        return {
          type: "interactive_exercise",
          kind: "card_select",
          promptDa: content.promptDa,
          numberLabel: content.numberLabel,
          cards: content.cards,
          hintDa: content.hintDa,
        };
      case "sentence_completion":
        return {
          type: "interactive_exercise",
          kind: "sentence_completion",
          promptDa: content.promptDa,
          sentences: content.sentences.map((s) => ({
            id: s.id,
            prefixDa: s.prefixDa,
            suffixDa: s.suffixDa,
            options: s.options.map((o) => ({ id: o.id, textDa: o.textDa })),
          })),
          hintDa: content.hintDa,
        };
      case "classification":
        return {
          type: "interactive_exercise",
          kind: "classification",
          promptDa: content.promptDa,
          items: content.items.map((i) => ({ id: i.id, labelDa: i.labelDa })),
          sets: content.sets,
          hintDa: content.hintDa,
        };
      case "ordering":
        return {
          type: "interactive_exercise",
          kind: "ordering",
          promptDa: content.promptDa,
          items: content.items,
          initialOrder: content.initialOrder,
          hintDa: content.hintDa,
        };
      case "equation_steps":
        return {
          type: "interactive_exercise",
          kind: "equation_steps",
          promptDa: content.promptDa,
          startEquationLatex: content.startEquationLatex,
          hintDa: content.hintDa,
        };
      case "structured_task":
        return {
          type: "interactive_exercise",
          kind: "structured_task",
          componentKey: content.componentKey,
          promptDa: content.promptDa,
          fields: content.fields.map((f) => ({ label: f.label, field: stripAnswerField(f.field) })),
          hintsDa: content.hintsDa,
        };
      case "graph_task":
        return {
          type: "interactive_exercise",
          kind: "graph_task",
          promptDa: content.promptDa,
          functionTemplate: content.functionTemplate,
          parameters: content.parameters,
          targetPoints: content.targetPoints,
          viewBounds: content.viewBounds,
          hintDa: content.hintDa,
        };
      case "triangle_task":
        return {
          type: "interactive_exercise",
          kind: "triangle_task",
          promptDa: content.promptDa,
          rightAngleVertex: content.rightAngleVertex,
          givenAngleVertex: content.givenAngleVertex,
          givenAngleDegrees: content.givenAngleDegrees,
          knownSideRole: content.knownSideRole,
          knownSideValue: content.knownSideValue,
          unknownSideRole: content.unknownSideRole,
          hintDa: content.hintDa,
        };
      case "statistics_task":
        return {
          type: "interactive_exercise",
          kind: "statistics_task",
          promptDa: content.promptDa,
          dataset: content.dataset,
          askFor: content.askFor,
          hintDa: content.hintDa,
        };
      case "probability_task":
        return {
          type: "interactive_exercise",
          kind: "probability_task",
          promptDa: content.promptDa,
          trials: content.trials,
          successLabel: content.successLabel,
          successLabelDa: content.successLabelDa,
          theoreticalProbability: content.theoreticalProbability,
          askFor: content.askFor,
          hintDa: content.hintDa,
        };
    }
  }
  return content;
}

export async function getPublishedContentBlocks(lessonId: string): Promise<ClientLessonContentBlock[]> {
  const rows = await db
    .select()
    .from(lessonContentBlocks)
    .where(and(eq(lessonContentBlocks.lessonId, lessonId), eq(lessonContentBlocks.publicationStatus, "published")))
    .orderBy(asc(lessonContentBlocks.sortOrder));

  return rows.map((row) => ({
    id: row.id,
    blockType: row.blockType,
    titleDa: row.titleDa,
    content: toClientContent(row.content),
  }));
}

// Just which blocks are done, not full score history — nothing reads
// completion history yet (see the schema comment on
// lessonContentBlockCompletions), so re-deriving more than "done or not" here
// would be unused complexity.
export async function getCompletedBlockIds(userId: string, blockIds: string[]): Promise<Set<string>> {
  if (blockIds.length === 0) return new Set();
  const rows = await db
    .select({ blockId: lessonContentBlockCompletions.blockId })
    .from(lessonContentBlockCompletions)
    .where(and(eq(lessonContentBlockCompletions.userId, userId), inArray(lessonContentBlockCompletions.blockId, blockIds)));
  return new Set(rows.map((r) => r.blockId));
}

/**
 * Critical student-facing integration audit, section 3 — "establish a
 * shared lesson composition and delivery service... the real ChapterPlayer
 * must consume this shared architecture... do not create a parallel
 * course interface." This is that shared service for the two step types
 * that are SYNTHESIZED server-side rather than stored as real
 * `lesson_content_blocks` rows: the teaching-mode exploration activity and
 * the dynamic-family exercise (real-or-preview).
 *
 * Previously this exact logic lived only inside /explore/page.tsx — every
 * HF-MAT-C lesson is grouped into a `chapters` row (confirmed: 287/287),
 * so EVERY student reaches a lesson through `/chapters/[chapterId]`'s
 * ChapterPlayer, never `/explore` directly, meaning none of this content
 * was actually reachable from the primary Mine kurser journey at all.
 * ChapterPlayer already renders these block types correctly — it already
 * reuses LessonStepPath's own `StepBody`/`STEP_ICONS` — the only missing
 * piece was that `getChapterWithAfsnit` never built them. Both callers
 * (`/explore/page.tsx` and `chapters.ts`'s `getChapterWithAfsnit`) now call
 * this one function instead of keeping two copies of the same logic.
 */
export async function getDynamicActivityBlocks(
  catalogueCode: string | null,
  isReviewerUser: boolean,
): Promise<ClientLessonContentBlockContent[]> {
  if (!catalogueCode) return [];
  // Deferred imports (not top-level) specifically to avoid pulling the
  // client-component widget modules (MathLive, JSXGraph, teaching
  // explorers) into every module that imports this file for its plain
  // data types — only the two server-side data/registry modules below are
  // actually needed here, and only at call time.
  const [{ pickApprovedFamily, pickPreviewableFamily }, { DYNAMIC_LESSON_WIDGETS }, { TEACHING_MODE_WIDGETS }] = await Promise.all([
    import("@/lib/exercise-generation/instance-store"),
    import("@/components/lessons/dynamic-lesson-widgets"),
    import("@/components/teaching/teaching-mode-widgets"),
  ]);

  const blocks: ClientLessonContentBlockContent[] = [];

  // Teaching-mode exploration always precedes the assessment step when
  // both exist — never gated on family approval (no answer key to
  // protect, nothing persisted).
  if (TEACHING_MODE_WIDGETS[catalogueCode]) {
    blocks.push({ type: "teaching_explore", catalogueCode });
  }

  const approvedFamily = await pickApprovedFamily(catalogueCode);
  if (approvedFamily && DYNAMIC_LESSON_WIDGETS[catalogueCode]) {
    blocks.push({ type: "generated_practice", catalogueCode, familyId: approvedFamily.familyId });
  } else if (!approvedFamily && isReviewerUser && DYNAMIC_LESSON_WIDGETS[catalogueCode]) {
    const previewFamily = await pickPreviewableFamily(catalogueCode);
    if (previewFamily) {
      blocks.push({
        type: "generated_practice",
        catalogueCode,
        familyId: previewFamily.familyId,
        preview: { seed: randomUUID() },
      });
    }
  }

  return blocks;
}

function synthWrapperId(prefix: string, catalogueCode: string): string {
  return `${prefix}:${catalogueCode}`;
}

/** Wraps `getDynamicActivityBlocks`' bare content into full
 * `ClientLessonContentBlock`s with their established synthetic ids and
 * Danish titles — the one place both callers get these from, so the ids
 * (and the "preview" vs "real" title wording) can never drift apart
 * between /explore and ChapterPlayer. */
export async function getDynamicActivityStepBlocks(catalogueCode: string | null, isReviewerUser: boolean): Promise<ClientLessonContentBlock[]> {
  const contents = await getDynamicActivityBlocks(catalogueCode, isReviewerUser);
  const blocks: ClientLessonContentBlock[] = [];
  for (const content of contents) {
    if (content.type === "teaching_explore") {
      blocks.push({ id: synthWrapperId("teaching-explore", content.catalogueCode), blockType: "teaching_explore", titleDa: "Udforsk", content });
    } else if (content.type === "generated_practice") {
      const isPreview = !!content.preview;
      blocks.push({
        id: synthWrapperId(isPreview ? "generated-practice-preview" : "generated-practice", content.catalogueCode),
        blockType: "generated_practice",
        titleDa: isPreview ? "Øv dig — forhåndsvisning" : "Øv dig — ny opgave hver gang",
        content,
      });
    }
  }
  return blocks;
}
