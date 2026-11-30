/**
 * The reusable teaching-activity contract (master prompt's own explicit
 * instruction: "do not build hundreds of disconnected lesson-specific
 * explorers... extend the existing shared architecture"). Mirrors
 * `exercise-generation/types.ts`'s own `ExerciseFamilyDefinition` split
 * exactly on purpose: a PURE definition (mathematical model, explanation,
 * discovery questions, completion condition — all plain data/functions,
 * directly unit-testable with no React involved) separate from the
 * component that renders it, registered separately in
 * `teaching-activity-widgets.ts` the same way `dynamic-lesson-widgets.ts`
 * is split from `ExerciseFamilyDefinition`. A definition with no
 * registered component is a real, honest state (metadata exists, nothing
 * renders it yet), same as a lesson context naming a family that hasn't
 * been built.
 *
 * Deliberately generic over `TState` (the student-controlled parameters,
 * e.g. `{ base, exponent }` for powers) and `TModel` (whatever the pure
 * mathematical model computes from that state, e.g. the expansion string
 * and numeric value) — every other field is a pure function of one or
 * both, which is what keeps the explanation, discovery questions and
 * rendered representation from ever silently disagreeing with each
 * other, the same discipline `ExerciseFamilyDefinition` already applies
 * to assessment.
 */

export type TeachingActivityId = string;

export type TeachingActivityDefinition<TState, TModel> = {
  activityId: TeachingActivityId;
  version: string;
  /** What the student should understand after this activity — carried
   * over near-verbatim from the lesson's own manuscript/learning
   * objective, the same discipline `ExerciseLessonContext.learningObjective`
   * already applies. */
  learningObjectiveDa: string;
  /** Which lesson(s) this activity is appropriate for — checked the same
   * way `ExerciseFamilyDefinition.supportedLessonCodes` is, so a teaching
   * activity can never be wired to a lesson it wasn't actually built for. */
  compatibleLessonCodes: readonly string[];
  /** The actual mathematics — a pure function of student-controlled
   * state, with NO randomness and NO dependency on any assessment
   * instance. This is what makes "don't leak assessment answers through
   * teaching visualizations" true by construction: this model never
   * reads an assessment's seed/params, so there is nothing to leak. */
  computeModel: (state: TState) => TModel;
  initialState: TState;
  /** Human-readable description of what the student can actually do —
   * not enforced by the type system, but required so a reviewer/auditor
   * can check the real interaction against this claim (same role
   * `requiredConcepts` plays for exercise families). */
  allowedInteractionsDa: readonly string[];
  /** A natural Danish explanation, re-derived every time state changes —
   * must explain WHAT the concept means, WHY the method works, and HOW
   * the relationship changes, not just restate the computed numbers
   * (master prompt's own explicit "why", repeated every batch this
   * session for a reason). */
  explainDa: (state: TState, model: TModel) => string;
  /** Optional guiding questions a student could ask themselves while
   * exploring — not graded, not required, present only where the
   * activity genuinely has a discovery angle (e.g. "what happens if you
   * double the exponent?"). */
  discoveryQuestionsDa?: (state: TState, model: TModel) => string[];
  /** What "explored enough" means, in human terms — e.g. "changed both
   * parameters at least once." Never itself evidence of independent
   * mastery (master prompt: "do not treat completing a guided exploration
   * as sufficient evidence of independent mastery") — purely descriptive,
   * never fed into `recordPractiseResult` or any mastery-evidence path. */
  educationalCompletionConditionDa: string;
  /** What animates, and why — documented even when the current
   * implementation is a plain re-render rather than a genuinely animated
   * transition, so a future upgrade has a concrete claim to satisfy
   * rather than a blank slate. */
  animationBehaviorDa: string;
  /** Concrete accessibility commitments this activity makes (keyboard
   * operability, aria-labels, not color-only signal) — checked against
   * the real component, not assumed from "it's just buttons." */
  accessibilityNotesDa: string;
};
