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

// Shared by the protected preview route (practice-dynamic/page.tsx) and the
// real lesson practise flow (LessonStepPath.tsx's "generated_practice" step)
// — one map, not two, so a new family's widget is wired into both places by
// construction rather than by remembering to update both.
//
// Adding or removing a key here also means updating
// `src/lib/lessons/dynamic-widget-lesson-codes.ts`'s own plain catalogue-
// code list by hand — that file exists specifically so a Node script
// (coverage-report.ts, any future one) can ask "is this lesson's practice
// widget wired?" without importing this file's MathLive/JSXGraph-touching
// components, which crash outside a browser.
//
// Each lesson currently has exactly one compatible dynamic family (see each
// lesson context's own `compatibleFamilyIds`), so a simple map is enough —
// this becomes a real "ask which family is active, then pick a widget"
// dispatch only once a lesson genuinely offers more than one, which none
// do yet (CLAUDE.md: don't build for a case that doesn't exist).
export const DYNAMIC_LESSON_WIDGETS: Record<
  string,
  React.ComponentType<{
    catalogueCode: string;
    onGraded?: () => void;
    preview?: { familyId: string; seed: string };
    // Only the widgets in MODE_AWARE_WIDGETS below actually read this —
    // declared here (optional) so the Demonstrate page can pass it through
    // a plain record lookup without an excess-property error; isModeAwareWidget
    // is the real gate deciding whether a widget honors it.
    mode?: "practise" | "demonstrate";
  }>
> = {
  "HF-MAT-C-17-07": GeneratedTriangleExercise,
  "HF-MAT-C-05-06": GeneratedEquationStepsExercise,
  "HF-MAT-C-01-01": GeneratedNumberSetExercise,
  "HF-MAT-C-01-02": GeneratedNumberLineExercise,
  "HF-MAT-C-01-03": GeneratedNumericExercise,
  "HF-MAT-C-01-04": GeneratedNumericExercise,
  "HF-MAT-C-01-05": GeneratedNumericExercise,
  "HF-MAT-C-01-06": GeneratedNumericExercise,
  "HF-MAT-C-01-07": GeneratedNumericExercise,
  "HF-MAT-C-02-01": GeneratedFractionExercise,
  "HF-MAT-C-02-02": GeneratedFractionExercise,
  "HF-MAT-C-02-03": GeneratedFractionExercise,
  "HF-MAT-C-02-04": GeneratedFractionExercise,
  "HF-MAT-C-02-05": GeneratedFractionExercise,
  "HF-MAT-C-02-06": GeneratedFractionExercise,
  "HF-MAT-C-02-07": GeneratedFractionExercise,
  "HF-MAT-C-03-01": GeneratedNumericExercise,
  "HF-MAT-C-03-02": GeneratedNumericExercise,
  "HF-MAT-C-03-03": GeneratedNumericExercise,
  "HF-MAT-C-03-04": GeneratedNumericExercise,
  "HF-MAT-C-03-05": GeneratedNumericExercise,
  "HF-MAT-C-03-06": GeneratedPowerEquationExercise,
  "HF-MAT-C-03-07": GeneratedNumericExercise,
  "HF-MAT-C-04-01": GeneratedNumericExercise,
  "HF-MAT-C-04-02": GeneratedNumericExercise,
  "HF-MAT-C-04-03": GeneratedExpressionExercise,
  "HF-MAT-C-04-04": GeneratedExpressionExercise,
  "HF-MAT-C-04-05": GeneratedExpressionExercise,
  "HF-MAT-C-04-06": GeneratedExpressionExercise,
  "HF-MAT-C-04-07": GeneratedNumericExercise,
  "HF-MAT-C-05-01": GeneratedNumericExercise,
  "HF-MAT-C-05-02": GeneratedNumericExercise,
  "HF-MAT-C-05-04": GeneratedNumericExercise,
  "HF-MAT-C-05-05": GeneratedNumericExercise,
  "HF-MAT-C-05-07": GeneratedNumericExercise,
  "HF-MAT-C-05-08": GeneratedNumericExercise,
  "HF-MAT-C-05-09": GeneratedNumericExercise,
  "HF-MAT-C-05-10": GeneratedNumericExercise,
  "HF-MAT-C-05-11": GeneratedNumericExercise,
  "HF-MAT-C-05-13": GeneratedNumericExercise,
  "HF-MAT-C-06-01": GeneratedNumericExercise,
  "HF-MAT-C-06-02": GeneratedNumericExercise,
  "HF-MAT-C-06-03": GeneratedExpressionExercise,
  "HF-MAT-C-06-04": GeneratedExpressionExercise,
  "HF-MAT-C-06-05": GeneratedExpressionExercise,
  "HF-MAT-C-06-06": GeneratedExpressionExercise,
  "HF-MAT-C-07-01": GeneratedNumericExercise,
  "HF-MAT-C-07-02": GeneratedNumericExercise,
  "HF-MAT-C-07-03": GeneratedNumericExercise,
  "HF-MAT-C-07-04": GeneratedNumericExercise,
  "HF-MAT-C-07-05": GeneratedNumericExercise,
  "HF-MAT-C-07-06": GeneratedNumericExercise,
  "HF-MAT-C-07-07": GeneratedNumericExercise,
  "HF-MAT-C-07-08": GeneratedNumericExercise,
  "HF-MAT-C-07-09": GeneratedNumericExercise,
  "HF-MAT-C-07-10": GeneratedNumericExercise,
  "HF-MAT-C-08-01": GeneratedNumericExercise,
  "HF-MAT-C-08-02": GeneratedNumericExercise,
  "HF-MAT-C-08-03": GeneratedNumericExercise,
  "HF-MAT-C-08-04": GeneratedNumericExercise,
  "HF-MAT-C-08-05": GeneratedNumericExercise,
  "HF-MAT-C-08-06": GeneratedNumericExercise,
  "HF-MAT-C-08-07": GeneratedNumericExercise,
  "HF-MAT-C-08-08": GeneratedNumericExercise,
  "HF-MAT-C-08-09": GeneratedNumericExercise,
  "HF-MAT-C-08-10": GeneratedNumericExercise,
  "HF-MAT-C-09-03": GeneratedNumericExercise,
  "HF-MAT-C-09-04": GeneratedPointPlacementExercise,
  "HF-MAT-C-09-05": GeneratedNumericExercise,
  "HF-MAT-C-09-06": GeneratedNumericExercise,
  "HF-MAT-C-09-07": GeneratedPointPlacementExercise,
  "HF-MAT-C-09-08": GeneratedNumericExercise,
  "HF-MAT-C-09-09": GeneratedNumericExercise,
  "HF-MAT-C-09-10": GeneratedNumericExercise,
  "HF-MAT-C-09-11": GeneratedNumericExercise,
  "HF-MAT-C-09-12": GeneratedNumericExercise,
  "HF-MAT-C-09-13": GeneratedNumericExercise,
  "HF-MAT-C-10-02": GeneratedNumericExercise,
  "HF-MAT-C-10-03": GeneratedNumericExercise,
  "HF-MAT-C-10-05": GeneratedNumericExercise,
  "HF-MAT-C-10-06": GeneratedNumericExercise,
  "HF-MAT-C-10-08": GeneratedNumericExercise,
  "HF-MAT-C-10-13": GeneratedNumericExercise,
  "HF-MAT-C-10-15": GeneratedNumericExercise,
};

/**
 * Which of the widgets above actually thread a `mode` prop through to
 * `getOrCreateActiveInstance` and so can safely render a genuine,
 * independently-tracked Demonstrate instance (directive: "integrate
 * dynamic generation into Demonstrate mode"). Derived from the single
 * map above rather than duplicating the catalogue-code list — a widget
 * not in this set still works perfectly for Practise; it just isn't
 * wired into Demonstrate yet, and the Demonstrate page must know that
 * honestly rather than silently handing it a `mode` prop it ignores
 * (which would resume/create a plain practise instance under an
 * "independent assessment" heading).
 */
const MODE_AWARE_WIDGETS: ReadonlySet<unknown> = new Set([
  GeneratedNumericExercise,
  GeneratedFractionExercise,
  GeneratedEquationStepsExercise,
]);

/** A plain boolean predicate rather than a component-returning function —
 * the caller still resolves the actual widget via a direct index into
 * `DYNAMIC_LESSON_WIDGETS` so the JSX tag stays a stable object reference,
 * not one produced by a function call during render. */
export function isModeAwareWidget(catalogueCode: string): boolean {
  const widget = DYNAMIC_LESSON_WIDGETS[catalogueCode];
  return !!widget && MODE_AWARE_WIDGETS.has(widget);
}
