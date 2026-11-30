import { pgTable, uuid, text, integer, jsonb, timestamp, pgEnum, unique } from "drizzle-orm/pg-core";
import { lessons, publicationStatusEnum } from "./lessons";
import { users } from "./auth";
import type { AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";

// A lesson with no rows here renders the legacy fixed-section Explore page
// (explanationDa/workedExampleDa/exploreGeogebraConfig) exactly as before —
// this table is purely additive. Only new lessons are authored block-by-block.
export const lessonContentBlockTypeEnum = pgEnum("lesson_content_block_type", [
  "text_explanation",
  "definition",
  "worked_example",
  "interactive_explore",
  "knowledge_check",
  "video",
  "quiz_set",
  "summary",
  "interactive_exercise",
]);

export type KnowledgeCheckOption = { id: string; textDa: string; isCorrect: boolean };
export type QuizSetQuestion = {
  id: string;
  promptDa: string;
  options: KnowledgeCheckOption[];
  explanationDa: string;
};

// A number-set badge (ℕ/ℤ/ℚ/ℝ) reused across several interactive_exercise
// kinds below — always the same 4 sets for this lesson, but kept generic
// (not a literal enum) since a future lesson's exercise may use a different
// set of labels entirely.
export type NumberSetOption = { id: string; symbolDa: string; nameDa: string };

export type SentenceBlankOption = { id: string; textDa: string; isCorrect: boolean };
export type SentenceBlank = {
  id: string;
  prefixDa: string;
  suffixDa: string;
  options: SentenceBlankOption[];
  explanationDa: string;
};

export type ClassificationItem = {
  id: string;
  labelDa: string;
  correctSetId: string;
  explanationDa: string;
};

// Twelve distinct interaction types sharing one block type and one grading/
// completion pipeline (content-block-actions.ts's submitInteractiveExercise)
// — the mathematical skill picks the interaction, not the other way around,
// per the lesson's own request. Discriminated on `kind` (content.type stays
// "interactive_exercise" throughout, matching the blockType column).
export type InteractiveExerciseContent =
  | {
      type: "interactive_exercise";
      kind: "set_membership";
      promptDa: string;
      numberLabel: string;
      sets: NumberSetOption[]; // ordered outermost → innermost, e.g. R,Q,Z,N
      correctSetId: string;
      explanationDa: string;
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "visual_choice";
      promptDa: string;
      discoveryDa: string;
      options: KnowledgeCheckOption[];
      // Keyed by option id — unlike knowledge_check's one explanationDa, every
      // option (right or wrong) gets its own tailored explanation.
      explanationsDa: Record<string, string>;
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "card_select";
      promptDa: string;
      numberLabel: string;
      cards: NumberSetOption[];
      correctCardId: string;
      explanationDa: string;
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "sentence_completion";
      promptDa: string;
      sentences: SentenceBlank[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "classification";
      promptDa: string;
      items: ClassificationItem[];
      sets: NumberSetOption[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "ordering";
      promptDa: string;
      items: NumberSetOption[];
      initialOrder: string[]; // fixed shuffle, baked in at authoring time so SSR/CSR match
      correctOrder: string[];
      explanationDa: string;
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "equation_steps";
      promptDa: string;
      // The equation as given, e.g. "3x+7=22" — not the student's working.
      startEquationLatex: string;
      solutionX: number;
      hintDa: string;
      // Shown once solved — a method recap, not a worked solution (the
      // point is the student found their own path there).
      explanationDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "structured_task";
      // Drives which visual treatment renders (balance/sort/graph/triangle/
      // etc., per the supplied curriculum package's own component_key) —
      // grading is generic over `fields` regardless of this value, so an
      // unrecognized key still grades correctly behind a plain fallback UI.
      componentKey: string;
      promptDa: string;
      fields: { label: string; field: AnswerField }[];
      hintsDa: string[];
      explanationDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "graph_task";
      // A genuinely manipulable interaction, not a question-plus-input-field:
      // the student drags GeoGebra sliders for each named parameter and
      // watches the graph update live, rather than typing a final answer —
      // Part 4.1's own worked example (find a, b in f(x)=a·x+b so the line
      // passes through two given points).
      promptDa: string;
      // In terms of x and the named parameters below, e.g. "a*x+b".
      functionTemplate: string;
      parameters: { name: string; min: number; max: number; step: number }[];
      targetPoints: { x: number; y: number }[];
      viewBounds?: [xMin: number, xMax: number, yMin: number, yMax: number];
      hintDa: string;
      // Shown once solved — a method recap, not a worked solution.
      explanationDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "triangle_task";
      // Generic framing only — never embeds this instance's angle/side
      // numbers, so it can't drift from them. The actual scenario sentence,
      // the diagram, and the grading are all derived from the fields below
      // by src/lib/validation/triangle-task.ts, so what the student reads
      // and what gets graded can never disagree. No explanationDa field —
      // the worked solution is generated from these fields at grading time
      // (explainTriangleTask), never hand-authored, for the same reason.
      promptDa: string;
      rightAngleVertex: "A" | "B" | "C";
      givenAngleVertex: "A" | "B" | "C"; // must differ from rightAngleVertex
      givenAngleDegrees: number; // strictly between 0 and 90
      knownSideRole: "hypotenuse" | "opposite" | "adjacent";
      knownSideValue: number; // cm, strictly positive
      unknownSideRole: "hypotenuse" | "opposite" | "adjacent"; // must differ from knownSideRole
      hintDa: string;
      // Present only for instances produced by the exercise-generation
      // architecture (src/lib/exercise-generation/) — absent on the two
      // hand-authored reference instances. Carries exactly enough to
      // reproduce the instance (family ID + generator version + seed),
      // never a second copy of the math itself, matching §20's "persist
      // enough immutable information to restore a previously delivered
      // exercise" without duplicating the source of truth.
      generation?: { familyId: string; generatorVersion: string; seed: string };
    }
  | {
      type: "interactive_exercise";
      kind: "statistics_task";
      // Generic framing only, same correspondence rule as triangle_task —
      // the dataset is shown as a real dot-plot and the per-statistic step
      // text is generated from `dataset`/`askFor` by
      // src/lib/validation/statistics-task.ts, never duplicated as free
      // text that could drift. No stored answer key: every statistic is
      // re-derived from `dataset` at grading time.
      promptDa: string;
      dataset: number[];
      // Which statistics this instance asks for, in solving order — each
      // becomes its own sequential step (same scaffolded pattern as
      // triangle_task's identify/relationship/calculate).
      askFor: ("mean" | "median" | "q1" | "q3" | "range" | "iqr")[];
      hintDa: string;
    }
  | {
      type: "interactive_exercise";
      kind: "probability_task";
      // Same correspondence rule as triangle_task/statistics_task — the
      // trial sequence is a fixed, given dataset (never a per-request
      // random draw), and theoreticalProbability is the model's own stated
      // assumption, not derived from the trials. The observed frequency is
      // always re-derived from `trials` at grading time, never stored.
      promptDa: string;
      trials: string[]; // e.g. ["T","H","T",...] — a fixed, authored sequence
      successLabel: string; // which value in `trials` is being counted, e.g. "T"
      successLabelDa: string; // display name, e.g. "plat"
      theoreticalProbability: number; // the assumed model's probability of successLabel
      askFor: ("frequency" | "theoretical")[];
      hintDa: string;
    };

// Discriminated on `type` (not the blockType column) — same convention as
// GeneratorConfig in practice.ts, so renderers switch on content.type.
export type LessonContentBlockContent =
  | { type: "text_explanation"; bodyDa: string }
  | { type: "definition"; termDa: string; definitionDa: string }
  | { type: "worked_example"; problemDa: string; bodyDa: string }
  | {
      type: "interactive_explore";
      promptDa?: string;
      appName: string;
      setupCommands: string[];
      // Most constructions don't fit GeoGebra's default window — see
      // GeoGebraApplet.tsx's own comment on why this exists.
      viewBounds?: [xMin: number, xMax: number, yMin: number, yMax: number];
      showAlgebraInput?: boolean;
      // Object name -> RGB — SetColor(...) isn't a valid evalCommand string
      // (see GeoGebraApplet.tsx), so color is its own declarative field.
      colors?: Record<string, [red: number, green: number, blue: number]>;
      // "G" for a graphics-only view — see GeoGebraApplet.tsx's own comment.
      perspective?: string;
    }
  | { type: "knowledge_check"; promptDa: string; options: KnowledgeCheckOption[]; explanationDa: string }
  // videoUrl null renders the existing VideoOrPlaceholder "coming soon" state —
  // same honest-empty-state pattern as lessons.videoUrl, just per-step instead
  // of per-lesson.
  | { type: "video"; durationMinutes: number; videoUrl: string | null }
  // A bundle of questions scored as one unit (vs. knowledge_check's single
  // lightweight inline check) — matches the reference's "11 spørgsmål" quiz
  // nodes and is what lessonContentBlockCompletions.correctCount/totalCount
  // is for.
  | { type: "quiz_set"; questions: QuizSetQuestion[] }
  | { type: "summary"; bodyDa: string }
  | InteractiveExerciseContent;

export const lessonContentBlocks = pgTable("lesson_content_blocks", {
  id: uuid("id").primaryKey().defaultRandom(),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  blockType: lessonContentBlockTypeEnum("block_type").notNull(),
  titleDa: text("title_da"),
  content: jsonb("content").notNull().$type<LessonContentBlockContent>(),
  sortOrder: integer("sort_order").notNull().default(0),
  publicationStatus: publicationStatusEnum("publication_status").notNull().default("draft"),
});

// Durable per-step progress for the step-path UI — without this, "done"
// checkmarks would reset on every revisit. correctCount/totalCount are null
// for ungraded steps (reading/video) and set for knowledge_check/quiz_set;
// re-completing a step (e.g. retaking a quiz) overwrites the row rather than
// accumulating history, since nothing yet reads completion history over time
// (chapter-level aggregation, if built later, can start from here).
export const lessonContentBlockCompletions = pgTable(
  "lesson_content_block_completions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    blockId: uuid("block_id")
      .notNull()
      .references(() => lessonContentBlocks.id, { onDelete: "cascade" }),
    completedAt: timestamp("completed_at", { mode: "date" }).notNull().defaultNow(),
    correctCount: integer("correct_count"),
    totalCount: integer("total_count"),
  },
  (table) => [unique("lesson_content_block_completions_unique").on(table.userId, table.blockId)],
);
