import { z } from "zod";
import type { Rng } from "./rng";

/**
 * The shared exercise-family / exercise-instance / lesson-context contracts
 * (master prompt §09, §19, §20). Scoped to the fields this codebase actually
 * has a use for today — triangle-task is the first real consumer; extend a
 * field only when a second family genuinely needs it, not speculatively now
 * (CLAUDE.md: avoid abstractions used only once, avoid unnecessary
 * generality). The parts of §19's field list with no current consumer
 * (animation configuration, accessibility requirements, visualization
 * configuration as a *separate* object) are deliberately not modeled as
 * empty placeholders — triangle-task's own prompt/geometry/hints already
 * cover what a real board needs; a family with a different shape of
 * requirement should add its own field when it exists, not before.
 */

export const lessonContextSchema = z.object({
  catalogueCode: z.string(),
  /** "manuscript_aligned": built from the real manuscript, no recorded
   * video exists yet (§08's own sanctioned fallback — not a gap to hide).
   * "video_verified": a real video transcript/segment has been checked
   * against this record. "conflict": the video contradicts the manuscript
   * or curriculum and needs human review before being trusted. */
  sourceStatus: z.enum(["manuscript_aligned", "video_verified", "conflict"]),
  /** Whether a human educator has reviewed this record for educational
   * accuracy, independent of `sourceStatus` (which is about which SOURCE
   * grounded the record, not who checked it). Every record produced so far
   * — hand-written or pipeline-extracted — is "ai_extracted": no lesson
   * context has had independent human educator review yet. Never set
   * "human_reviewed" without that review actually having happened (master
   * prompt: "do not falsely classify automatically extracted content as
   * human-reviewed"). */
  reviewStatus: z.enum(["ai_extracted", "human_reviewed"]),
  /** The lesson's own stated goal, carried over near-verbatim from the
   * manuscript source's `laeringsmaal` field — kept separate from
   * `conceptsIntroduced` (a goal statement, not a concept list). */
  learningObjective: z.string().min(1),
  /** Formal terms/definitions this lesson actually states, distinct from
   * `conceptsIntroduced` (the broader ideas taught) — may be empty for a
   * lesson that's pure practice/review and introduces no new term. */
  definitions: z.array(z.string()),
  conceptsIntroduced: z.array(z.string()).min(1),
  formulasTaught: z.array(z.string()),
  notationTaught: z.array(z.string()),
  calculationMethodsTaught: z.array(z.string()),
  workedExamples: z.array(z.string()).min(1),
  prerequisiteConcepts: z.array(z.string()),
  /** Concepts a generator must NOT reach for, even if mathematically
   * adjacent — e.g. this lesson teaches sin only, so a generator must never
   * produce a cos/tan-relationship instance under this lesson's context,
   * no matter how "similar" the triangle math is (§07, §28, §50). */
  excludedConcepts: z.array(z.string()),
  expectedAbilities: z.array(z.string()).min(1),
  /** Which registered exercise family IDs this lesson context permits —
   * the lesson-alignment check (§18's own "must prevent incompatible
   * families from being selected") is just: is the requested family ID in
   * this list. */
  compatibleFamilyIds: z.array(z.string()).min(1),
});
export type ExerciseLessonContext = z.infer<typeof lessonContextSchema>;

export type ExerciseFamilyId = string;

/**
 * Everything a family must supply so the generation+persistence pipeline
 * can turn one rng draw into a complete, gradeable exercise instance,
 * without the pipeline needing to know anything family-specific. `TParams`
 * is the family's own generated mathematical model (§22's "one source of
 * truth") — every other function here is a pure projection of it, which is
 * exactly the property that keeps the question, illustration, answer,
 * worked solution and hints from ever disagreeing with each other.
 */
export type ExerciseFamilyDefinition<TParams, TAnswerKey> = {
  familyId: ExerciseFamilyId;
  generatorVersion: string;
  /** Catalogue codes this family is allowed to generate for — belt-and-
   * suspenders alongside the lesson context's own `compatibleFamilyIds`:
   * a family declares who it's *willing* to serve, a lesson context
   * declares who it's *willing* to accept. Both must agree. */
  supportedLessonCodes: readonly string[];
  requiredConcepts: readonly string[];
  /** The stage a freshly generated instance starts at (e.g. "identify") —
   * meaningful only to this family's own widget, which interprets and
   * transitions `stage` as the student progresses. Kept as a plain string,
   * not a family-specific union, so the shared instance store never needs
   * to know any family's stage names. */
  initialStage: string;
  /**
   * The ONLY place this family may call into `rng`. Must retry internally
   * (bounded — §21 "bounded retries") rather than ever return a value that
   * fails `validateParams`, and must throw a real Error (not return a
   * silently-invalid instance) if every attempt fails — "deliver a
   * controlled error", never "deliver a knowingly invalid exercise."
   */
  generateParams: (rng: Rng, context: ExerciseLessonContext) => TParams;
  /** Re-checks params independently of generateParams's own construction
   * logic — the same discipline `validate.ts` already applies to
   * hand-authored content, now applied to generated content too. */
  validateParams: (params: TParams) => string[];
  buildPromptDa: (params: TParams) => string;
  buildAnswerKey: (params: TParams) => TAnswerKey;
  buildExplanationDa: (params: TParams) => string;
  buildHintsDa: (params: TParams) => string[];
};

/**
 * One delivered, persisted exercise (§20). `answerKey` is protected —
 * callers that forward an instance to the client must strip it; see
 * `toClientInstance` usage at the call site, not a generic helper here,
 * since what's safe to expose is itself family-specific (triangle-task's
 * own content type already withholds the unknown side's value by design).
 */
export type ExerciseInstance<TParams, TAnswerKey> = {
  instanceId: string;
  lessonContentBlockId: string;
  familyId: ExerciseFamilyId;
  generatorVersion: string;
  seed: string;
  params: TParams;
  promptDa: string;
  hintsDa: string[];
  explanationDa: string;
  answerKey: TAnswerKey;
};
