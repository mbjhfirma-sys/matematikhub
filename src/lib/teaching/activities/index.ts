import { registerTeachingActivity, listTeachingActivities } from "../registry";
import type { TeachingActivityDefinition } from "../types";
import { numberLineExploreActivity } from "./number-line-explore";
import { powerExploreActivity } from "./power-explore";
import { fractionEquivalenceActivity } from "./fraction-equivalence";
import { equationBalanceActivity } from "./equation-balance";
import { percentageBarActivity } from "./percentage-bar";
import { growthFactorExploreActivity } from "./growth-factor-explore";
import { interestTimelineActivity } from "./interest-timeline";
import { casWorkflowActivity } from "./cas-workflow";
import { graphEquationExploreActivity } from "./graph-equation-explore";
import { functionMachineExploreActivity } from "./function-machine";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous over each activity's own TState/TModel, same necessity as registry.ts's own map.
const ALL_ACTIVITIES: TeachingActivityDefinition<any, any>[] = [
  numberLineExploreActivity,
  powerExploreActivity,
  fractionEquivalenceActivity,
  equationBalanceActivity,
  percentageBarActivity,
  growthFactorExploreActivity,
  interestTimelineActivity,
  casWorkflowActivity,
  graphEquationExploreActivity,
  functionMachineExploreActivity,
];

/** Mirrors `registerAllFamilies()`'s exact idempotency pattern (checks
 * the registry's own current state, not a local module-level flag — safe
 * under Next.js module re-evaluation/hot reload). */
export function registerAllTeachingActivities(): void {
  const alreadyRegistered = new Set(listTeachingActivities().map((a) => a.activityId));
  for (const activity of ALL_ACTIVITIES) {
    if (!alreadyRegistered.has(activity.activityId)) registerTeachingActivity(activity);
  }
}
