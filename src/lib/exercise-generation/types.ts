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
 * Directive J item 4 — "difficulty must reflect mathematical complexity,
 * not simply larger numbers." Three tiers, not a numeric scale: keeps each
 * family's own difficulty logic a small, readable branch per tier rather
 * than an open-ended parametric curve nothing could meaningfully tune.
 * "foundational" is the gentlest in-scope shape a lesson's own manuscript
 * opens with; "standard" is a family's original, unparameterized
 * generation (so a family that never grows difficulty tiers keeps exactly
 * its current behavior for the "standard" case — this is why it's the
 * default); "challenge" is harder in a structural sense specific to the
 * family (fewer excluded cases, a less scaffolded shape, a step the
 * standard tier avoids) — never just a wider number range on its own.
 */
export type DifficultyLevel = "foundational" | "standard" | "challenge";

/**
 * The 11 educational activity types this directive's own §2 asks every
 * family to declare itself as. Not every activity type a lesson needs has
 * a family built for it yet — most of today's 30 (and the 2 pre-existing)
 * families are "guided_practice"/"independent_practice"/"mastery_
 * assessment" by honest necessity: they ASSESS, they don't yet TEACH
 * (that gap is exactly what dedicated teaching-mode components, started
 * this pass with powers, are for — see `src/components/teaching/`).
 * `concept_introduction` and `interactive_exploration` are listed here
 * because the type exists for when a family genuinely earns it, not
 * because any assessment family should be mislabeled as one to pad
 * coverage numbers.
 */
export type PedagogicalActivityType =
  | "concept_introduction"
  | "interactive_exploration"
  | "mathematical_prediction"
  | "mathematical_construction"
  | "guided_practice"
  | "independent_practice"
  | "error_identification"
  | "error_correction"
  | "real_world_application"
  | "mathematical_reasoning"
  | "mastery_assessment";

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
   *
   * `difficulty` is optional and additive (Directive J item 4) — every
   * family already written before this parameter existed still compiles
   * and behaves identically (TypeScript permits calling a 2-arg function
   * with a 3rd argument it simply never reads), and the instance-creation
   * caller always passes "standard" when a family hasn't opted into real
   * difficulty tiers, which is a no-op for a family that ignores the
   * parameter entirely.
   *
   * `variant` is the same kind of optional, additive hint, one layer
   * further: a curated sequence's own slot (directive §10) may pin a
   * sub-skill to cover (e.g. identify-part's "numerator" vs
   * "denominator") instead of leaving it to that family's own internal
   * coin flip. A family that doesn't define any variants simply never
   * reads the 4th argument, same as `difficulty` before it.
   */
  generateParams: (rng: Rng, context: ExerciseLessonContext, difficulty?: DifficultyLevel, variant?: string) => TParams;
  /** Re-checks params independently of generateParams's own construction
   * logic — the same discipline `validate.ts` already applies to
   * hand-authored content, now applied to generated content too. */
  validateParams: (params: TParams) => string[];
  buildPromptDa: (params: TParams) => string;
  buildAnswerKey: (params: TParams) => TAnswerKey;
  buildExplanationDa: (params: TParams) => string;
  buildHintsDa: (params: TParams) => string[];
  /**
   * What kind of learning activity this family actually is — required
   * (not optional) so every family makes an honest, explicit claim rather
   * than silently defaulting to one. An array, not a single value: a few
   * families genuinely serve more than one purpose at once (e.g.
   * constructing a simplified expression IS both guided practice and
   * mathematical construction); most declare exactly one.
   */
  pedagogicalPurpose: readonly PedagogicalActivityType[];
  /**
   * Optional, systematic misconception-specific feedback (educational-
   * quality audit): called with the real params AND the student's actual
   * submission only once the generic grader has already said "incorrect"
   * — a family defines this ONLY when it can identify a SPECIFIC likely
   * mistake from the expression's own structure (e.g. "you computed this
   * left-to-right, ignoring operator precedence"), returning `undefined`
   * for any other wrong answer so the generic retry message still applies.
   * Most families need nothing here: a cross-cutting mistake like
   * right-magnitude-wrong-sign is already caught generically, for every
   * family, inside `gradeAnswerField` itself (`answer-kinds.ts`) — this
   * hook exists for the mistakes that genuinely need the family's own
   * mathematical structure to recognize.
   */
  buildMisconceptionFeedbackDa?: (params: TParams, studentValue: unknown) => string | undefined;
  /**
   * Subscription-based QA directive §1 — a genuine SECOND oracle for
   * mathematical correctness, independent of whatever arithmetic
   * `buildAnswerKey` itself used to arrive at its answer. Optional,
   * because writing one requires per-family mathematical knowledge (it
   * cannot be synthesized generically the way `validateParams`'s
   * structural checks can) — but when present, `math-verification.ts`
   * treats a failure here as a hard gate failure, not a judgment call.
   * Absence is recorded honestly in the verification result
   * (`hasIndependentReferenceCheck: false`), never silently treated as
   * "verified." See `quality/reference-checks.ts` for the shared,
   * reusable verification primitives (symbolic equivalence via the same
   * compute-engine the live grader uses, equation back-substitution,
   * tolerance-aware numeric recomputation) most families' checks are
   * built from.
   */
  referenceCheck?: (params: TParams, answerKey: TAnswerKey) => { ok: boolean; detail?: string };
  /**
   * Deliberately hand-constructed edge-case params, bypassing
   * generateParams/rng entirely — subscription-based QA directive §3's
   * "deliberate mathematical boundary cases rather than relying on seeds
   * named boundary." A random seed can happen to never land on, say, "the
   * rounding digit is exactly 5" or "the coefficient is exactly ±1"; this
   * guarantees math-verification.ts always exercises the specific edge
   * cases this family's own author knows are mathematically risky.
   */
  boundaryParams?: () => TParams[];
  /**
   * "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §2 — families
   * genuinely have no computation to independently re-check: the answer
   * key is a direct, uncomputed echo of a single generation parameter
   * (e.g. "place the point at the coordinates you were given," or "which
   * of a/b/c is the constant term" read straight off a param), not a
   * derived value a generator could get mathematically wrong. Set this to
   * a short, specific justification instead of leaving `referenceCheck`
   * unset silently — `math-verification.ts` records an explicit "exempt"
   * status for these, never conflating "nothing to check" with "an
   * independent check is still owed." Do not use this as an excuse to
   * skip writing a real `referenceCheck` for any family that DOES compute
   * something from its params.
   */
  noIndependentCheckNeeded?: string;
  /**
   * Extra data to fold into this family's content hash (`content-hash.ts`),
   * beyond what output-probing `generateParams`/`buildPromptDa`/
   * `buildExplanationDa`/`buildHintsDa`/`buildAnswerKey` and source-hashing
   * `buildMisconceptionFeedbackDa` already cover. Exists for a family whose
   * real behavior is driven by data a SHARED wrapper function closes over,
   * rather than by that wrapper's own source text — a configurable-family
   * factory (`families/configurable/`) is the first real case: every
   * family it builds shares identical wrapper source for
   * `buildMisconceptionFeedbackDa`, so without this hook, editing a
   * config's own wording/threshold logic would never move the hash even
   * though the family's real behavior changed. A hand-written family needs
   * nothing here — its functions' own source text already is the thing
   * that changed.
   */
  contentFingerprintExtra?: () => string;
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
