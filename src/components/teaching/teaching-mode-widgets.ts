import type React from "react";
import { PowerExplorer } from "@/components/teaching/PowerExplorer";
import { FractionEquivalenceExplorer } from "@/components/teaching/FractionEquivalenceExplorer";
import { EquationBalanceExplorer } from "@/components/teaching/EquationBalanceExplorer";
import { registerAllTeachingActivities } from "@/lib/teaching/activities/index";

registerAllTeachingActivities();

/**
 * Catalogue-code -> teaching-mode component, mirroring
 * `dynamic-lesson-widgets.ts`'s own `DYNAMIC_LESSON_WIDGETS` map exactly
 * (one shared map, read by both explore/page.tsx when deciding whether to
 * insert a step and LessonStepPath.tsx when rendering it) — kept as a
 * separate map, not merged into DYNAMIC_LESSON_WIDGETS, because a
 * teaching-mode component and an assessment widget are genuinely
 * different props/contracts (no catalogueCode/preview props needed here;
 * there's no instance to fetch, nothing is persisted). Each key here
 * must also be a real, registered `TeachingActivityDefinition`'s own
 * `compatibleLessonCodes` entry — checked directly in
 * `teaching-activities.test.ts`, so the two registries can't silently
 * drift apart.
 */
export const TEACHING_MODE_WIDGETS: Record<string, React.ComponentType> = {
  "HF-MAT-C-03-01": PowerExplorer,
  "HF-MAT-C-02-02": FractionEquivalenceExplorer,
  "HF-MAT-C-05-03": EquationBalanceExplorer,
};
