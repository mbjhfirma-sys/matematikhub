import type React from "react";
import { GeneratedTriangleExercise } from "@/components/lessons/GeneratedTriangleExercise";
import { GeneratedEquationStepsExercise } from "@/components/lessons/GeneratedEquationStepsExercise";
import { GeneratedNumericExercise } from "@/components/lessons/GeneratedNumericExercise";
import { GeneratedNumberSetExercise } from "@/components/lessons/GeneratedNumberSetExercise";
import { GeneratedNumberLineExercise } from "@/components/lessons/GeneratedNumberLineExercise";
import { GeneratedFractionExercise } from "@/components/lessons/GeneratedFractionExercise";
import { GeneratedPowerEquationExercise } from "@/components/lessons/GeneratedPowerEquationExercise";
import { GeneratedExpressionExercise } from "@/components/lessons/GeneratedExpressionExercise";
import { GeneratedPointPlacementExercise } from "@/components/lessons/GeneratedPointPlacementExercise";
import { GeneratedCoordinatePairExercise } from "@/components/lessons/GeneratedCoordinatePairExercise";
import { GeneratedCasWorkflowExercise } from "@/components/lessons/GeneratedCasWorkflowExercise";
import { GeneratedBoxplotConstructionExercise } from "@/components/lessons/GeneratedBoxplotConstructionExercise";
import { GeneratedSumkurveConstructionExercise } from "@/components/lessons/GeneratedSumkurveConstructionExercise";
import { GeneratedFractionModelExercise } from "@/components/lessons/GeneratedFractionModelExercise";
import { DYNAMIC_WIDGET_KIND_BY_LESSON, DYNAMIC_WIDGET_KIND_BY_FAMILY, MODE_AWARE_WIDGET_KINDS, type DynamicWidgetKind } from "@/lib/lessons/dynamic-widget-kinds";

type GeneratedWidgetComponent = React.ComponentType<{
  catalogueCode: string;
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  // Only mode-aware widgets (see MODE_AWARE_WIDGET_KINDS) actually read
  // this — declared here (optional) so the Demonstrate page can pass it
  // through a plain record lookup without an excess-property error.
  mode?: "practise" | "demonstrate";
  // Release-gate directive §1 — see PracticeSession.tsx's own copy of
  // this type for the full rationale. Declared here too so this same
  // record lookup works from PracticeSession without an excess-property
  // error.
  practiceRoundId?: string;
}>;

const WIDGET_COMPONENT_BY_KIND: Record<DynamicWidgetKind, GeneratedWidgetComponent> = {
  triangle: GeneratedTriangleExercise,
  "equation-steps": GeneratedEquationStepsExercise,
  numeric: GeneratedNumericExercise,
  "number-set": GeneratedNumberSetExercise,
  "number-line": GeneratedNumberLineExercise,
  fraction: GeneratedFractionExercise,
  "power-equation": GeneratedPowerEquationExercise,
  expression: GeneratedExpressionExercise,
  "point-placement": GeneratedPointPlacementExercise,
  "coordinate-pair": GeneratedCoordinatePairExercise,
  "cas-workflow": GeneratedCasWorkflowExercise,
  "boxplot-construct": GeneratedBoxplotConstructionExercise,
  "sumkurve-construct": GeneratedSumkurveConstructionExercise,
  "fraction-model-build": GeneratedFractionModelExercise,
};

/**
 * Shared by the protected preview route (practice-dynamic/page.tsx) and the
 * real lesson practise flow (LessonStepPath.tsx's "generated_practice" step)
 * — one map, not two, so a new family's widget is wired into both places by
 * construction rather than by remembering to update both.
 *
 * Built FROM `dynamic-widget-kinds.ts`'s plain lesson->kind data (not a
 * second hand-maintained lesson-code list) — adding a lesson here now means
 * editing exactly one file, and a Node script (coverage-report.ts) can read
 * the same lesson-code set without ever importing this file's MathLive/
 * JSXGraph-touching components, which crash outside a browser.
 */
export const DYNAMIC_LESSON_WIDGETS: Record<string, GeneratedWidgetComponent> = Object.fromEntries(
  Object.entries(DYNAMIC_WIDGET_KIND_BY_LESSON).map(([catalogueCode, kind]) => [catalogueCode, WIDGET_COMPONENT_BY_KIND[kind]]),
);

/**
 * Which lessons' widgets actually thread a `mode` prop through to
 * `getOrCreateActiveInstance` and so can safely render a genuine,
 * independently-tracked Demonstrate instance (directive: "integrate
 * dynamic generation into Demonstrate mode"). A lesson not covered here
 * still works perfectly for Practise; it just isn't wired into
 * Demonstrate yet, and the Demonstrate page must know that honestly
 * rather than silently handing it a `mode` prop it ignores (which would
 * resume/create a plain practise instance under an "independent
 * assessment" heading).
 */
export function isModeAwareWidget(catalogueCode: string): boolean {
  const kind = DYNAMIC_WIDGET_KIND_BY_LESSON[catalogueCode];
  return !!kind && MODE_AWARE_WIDGET_KINDS.has(kind);
}

/**
 * UNIFIED LEARNING EXPERIENCE directive §10 — a curated sequence's
 * per-slot widget, keyed by the family the round's current step needs
 * (`PracticeRoundState.currentFamilyId`), instead of the lesson's one
 * fixed `DYNAMIC_LESSON_WIDGETS[catalogueCode]` entry. A plain pre-built
 * record (not a lookup function) deliberately — `PracticeSession.tsx`
 * indexes it directly (`WIDGET_COMPONENT_BY_FAMILY[id]`), the same
 * "look up a component from a plain Record" shape every other caller of
 * `DYNAMIC_LESSON_WIDGETS` already uses, which keeps the component
 * reference something React (and the static-components lint rule) can
 * see is a stable, pre-existing value — never one freshly built inside
 * a render.
 */
export const WIDGET_COMPONENT_BY_FAMILY: Record<string, GeneratedWidgetComponent> = Object.fromEntries(
  Object.entries(DYNAMIC_WIDGET_KIND_BY_FAMILY).map(([familyId, kind]) => [familyId, WIDGET_COMPONENT_BY_KIND[kind]]),
);
