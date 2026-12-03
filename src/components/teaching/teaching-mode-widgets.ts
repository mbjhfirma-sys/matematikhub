import type React from "react";
import { NumberLineExplorer } from "@/components/teaching/NumberLineExplorer";
import { PowerExplorer } from "@/components/teaching/PowerExplorer";
import { FractionEquivalenceExplorer } from "@/components/teaching/FractionEquivalenceExplorer";
import { EquationBalanceExplorer } from "@/components/teaching/EquationBalanceExplorer";
import { PercentageBarExplorer } from "@/components/teaching/PercentageBarExplorer";
import { GrowthFactorExplorer } from "@/components/teaching/GrowthFactorExplorer";
import { InterestTimelineExplorer } from "@/components/teaching/InterestTimelineExplorer";
import { CasWorkflowExplorer } from "@/components/teaching/CasWorkflowExplorer";
import { GraphEquationExplorer } from "@/components/teaching/GraphEquationExplorer";
import { FunctionMachineExplorer } from "@/components/teaching/FunctionMachineExplorer";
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
  "HF-MAT-C-01-02": NumberLineExplorer,
  "HF-MAT-C-03-01": PowerExplorer,
  "HF-MAT-C-02-02": FractionEquivalenceExplorer,
  "HF-MAT-C-05-03": EquationBalanceExplorer,
  "HF-MAT-C-07-01": PercentageBarExplorer,
  "HF-MAT-C-07-02": PercentageBarExplorer,
  "HF-MAT-C-07-06": GrowthFactorExplorer,
  "HF-MAT-C-07-07": GrowthFactorExplorer,
  "HF-MAT-C-08-02": InterestTimelineExplorer,
  "HF-MAT-C-08-03": InterestTimelineExplorer,
  "HF-MAT-C-05-12": CasWorkflowExplorer,
  "HF-MAT-C-05-11": GraphEquationExplorer,
  "HF-MAT-C-09-01": FunctionMachineExplorer,
  "HF-MAT-C-09-02": FunctionMachineExplorer,
};
