import { createRng } from "./rng";
import { getFamily } from "./registry";
import { getLessonContext } from "./lesson-contexts";
import type { ExerciseFamilyDefinition } from "./types";
import { isFamilyEligibleForLesson } from "./family-eligibility";
import type { ClientExerciseInstance } from "./instance-store";

/**
 * Exercise Studio v2's preview path — deliberately stateless (no
 * `exercise_instances` row is ever written). Generation is already a pure
 * function of (familyId, generatorVersion, catalogueCode, seed) —
 * `getActiveExerciseInstance` in instance-store.ts only persists so a
 * student's progress survives a refresh; a reviewer's preview has no
 * progress worth persisting, so skipping persistence entirely is both
 * simpler and the strongest possible guarantee that "administrative
 * preview activity must not affect real student mastery or progress"
 * (master prompt instruction, this batch) — there is no row to affect.
 *
 * The "instance id" a preview hands back to a widget is a self-describing
 * token, not a database key. Every `submitGenerated*`/`markGeneratedHintUsed`
 * action in actions.ts recognizes this token and short-circuits to the
 * stateless path below instead of touching the database — which is also
 * why zero changes were needed to those call sites inside each
 * `Generated*Exercise` widget: they already just forward whatever id the
 * initial fetch gave them.
 */

const PREVIEW_PREFIX = "preview:";

export type PreviewSpec = { familyId: string; catalogueCode: string; seed: string };

export function encodePreviewInstanceId(spec: PreviewSpec): string {
  return `${PREVIEW_PREFIX}${encodeURIComponent(spec.familyId)}:${encodeURIComponent(spec.catalogueCode)}:${encodeURIComponent(spec.seed)}`;
}

export function decodePreviewInstanceId(instanceId: string): PreviewSpec | null {
  if (!instanceId.startsWith(PREVIEW_PREFIX)) return null;
  const parts = instanceId.slice(PREVIEW_PREFIX.length).split(":");
  if (parts.length !== 3) return null;
  const [familyId, catalogueCode, seed] = parts.map(decodeURIComponent);
  if (!familyId || !catalogueCode || !seed) return null;
  return { familyId, catalogueCode, seed };
}

/**
 * Re-derives the exact (family, params) pair a preview token stands for —
 * byte-identical every call, since it is the same deterministic
 * seed -> rng -> generateParams chain every other part of this codebase
 * already relies on. Throws (a studio bug, not a user-facing state) if the
 * family/lesson combination is not actually compatible — the same
 * belt-and-suspenders check `generateTriangleInstance` already applies to
 * real generation.
 */
export function resolvePreviewInstance<TParams = unknown, TAnswerKey = unknown>(
  spec: PreviewSpec,
): { family: ExerciseFamilyDefinition<TParams, TAnswerKey>; params: TParams } {
  const context = getLessonContext(spec.catalogueCode);
  const family = getFamily<TParams, TAnswerKey>(spec.familyId);
  if (!isFamilyEligibleForLesson(family, spec.catalogueCode)) {
    throw new Error(`${family.familyId} does not support ${spec.catalogueCode}`);
  }
  if (!context.compatibleFamilyIds.includes(family.familyId)) {
    throw new Error(`${spec.catalogueCode}'s lesson context does not permit ${family.familyId}`);
  }
  const rng = createRng(`${family.familyId}:${family.generatorVersion}:${spec.catalogueCode}:${spec.seed}`);
  const params = family.generateParams(rng, context);
  const issues = family.validateParams(params);
  if (issues.length > 0) {
    throw new Error(`preview instance failed runtime validation (generator bug): ${issues.join("; ")}`);
  }
  return { family, params };
}

/** The `ClientExerciseInstance`-shaped view every `Generated*Exercise`
 * widget already knows how to render, unchanged — this is what makes the
 * exact same production widget double as the admin preview. */
export function buildPreviewClientInstance(spec: PreviewSpec): ClientExerciseInstance {
  const { family, params } = resolvePreviewInstance(spec);
  return {
    id: encodePreviewInstanceId(spec),
    familyId: family.familyId,
    generatorVersion: family.generatorVersion,
    params,
    promptDa: family.buildPromptDa(params),
    hintsDa: family.buildHintsDa(params),
    stage: family.initialStage,
    studentState: {},
    hintUsed: false,
    isComplete: false,
    explanationDa: null,
  };
}
