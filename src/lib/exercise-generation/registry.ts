import type { ExerciseFamilyDefinition, ExerciseFamilyId } from "./types";

/**
 * The exercise family registry (master prompt §16 module 9, §18 "the
 * reusable exercise family must become the fundamental unit"). Deliberately
 * a plain in-memory Map, not a service — the master prompt's own §16 says
 * these modules "do not need to be separate services... prefer a
 * maintainable modular architecture inside the existing application."
 * Families register themselves once, at import time, from
 * `families/index.ts`.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the registry is necessarily heterogeneous over each family's own TParams/TAnswerKey; callers that know which family they asked for get the real type back via getFamily's generic.
const registry = new Map<ExerciseFamilyId, ExerciseFamilyDefinition<any, any>>();

export function registerFamily<TParams, TAnswerKey>(definition: ExerciseFamilyDefinition<TParams, TAnswerKey>): void {
  if (registry.has(definition.familyId)) {
    throw new Error(`exercise family already registered: ${definition.familyId}`);
  }
  registry.set(definition.familyId, definition);
}

export function getFamily<TParams = unknown, TAnswerKey = unknown>(
  familyId: ExerciseFamilyId,
): ExerciseFamilyDefinition<TParams, TAnswerKey> {
  const definition = registry.get(familyId);
  if (!definition) throw new Error(`unknown exercise family: ${familyId}`);
  return definition as ExerciseFamilyDefinition<TParams, TAnswerKey>;
}

/** Non-throwing membership check — lesson contexts may legitimately name a
 * planned-but-not-yet-built family in `compatibleFamilyIds` (the curriculum-
 * context pipeline and exercise-family construction are separate, staged
 * workstreams), so callers iterating a context's compatible family ids must
 * check this before calling `getFamily`, not rely on a throw to mean
 * "unapproved" — a thrown error there is a genuine crash, not a review gate. */
export function hasFamily(familyId: ExerciseFamilyId): boolean {
  return registry.has(familyId);
}

export function listFamilies(): ExerciseFamilyDefinition<unknown, unknown>[] {
  return [...registry.values()];
}
