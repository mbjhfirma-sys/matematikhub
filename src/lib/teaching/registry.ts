import type { TeachingActivityDefinition, TeachingActivityId } from "./types";

/**
 * Mirrors `exercise-generation/registry.ts` exactly — a plain in-memory
 * Map, not a service (same reasoning: the master prompt's own "prefer a
 * maintainable modular architecture inside the existing application").
 * Activities register themselves once, at import time, from
 * `activities/index.ts`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- necessarily heterogeneous over each activity's own TState/TModel; callers that know which activity they asked for get the real type back via getTeachingActivity's generic.
const registry = new Map<TeachingActivityId, TeachingActivityDefinition<any, any>>();

export function registerTeachingActivity<TState, TModel>(definition: TeachingActivityDefinition<TState, TModel>): void {
  if (registry.has(definition.activityId)) {
    throw new Error(`teaching activity already registered: ${definition.activityId}`);
  }
  registry.set(definition.activityId, definition);
}

export function getTeachingActivity<TState = unknown, TModel = unknown>(activityId: TeachingActivityId): TeachingActivityDefinition<TState, TModel> {
  const definition = registry.get(activityId);
  if (!definition) throw new Error(`unknown teaching activity: ${activityId}`);
  return definition as TeachingActivityDefinition<TState, TModel>;
}

export function hasTeachingActivity(activityId: TeachingActivityId): boolean {
  return registry.has(activityId);
}

export function listTeachingActivities(): TeachingActivityDefinition<unknown, unknown>[] {
  return [...registry.values()];
}

/** The lesson-alignment check — mirrors `pickApprovedFamily`'s own
 * belt-and-suspenders pattern: a registered activity declares which
 * lessons it's willing to serve, so a studio/explore-page lookup never
 * wires one to a lesson it wasn't actually built for. */
export function getTeachingActivityForLesson(catalogueCode: string): TeachingActivityDefinition<unknown, unknown> | null {
  for (const activity of registry.values()) {
    if (activity.compatibleLessonCodes.includes(catalogueCode)) return activity;
  }
  return null;
}
