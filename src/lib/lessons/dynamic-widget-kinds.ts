/**
 * "CONTINUED IMPLEMENTATION" directive — the single, browser-independent
 * source of "which lessons have a dynamic practice widget wired, and
 * which kind." Both `dynamic-lesson-widgets.ts` (the real React-component
 * map, which transitively imports MathLive/JSXGraph and so cannot be
 * imported from a plain Node script) and `coverage-report.ts` (a plain
 * `tsx` script, no browser globals) now derive from THIS module instead of
 * keeping two separately-maintained lesson-code lists in sync by hand —
 * closing the exact drift risk a previous pass's own doc comment flagged
 * ("that file exists specifically so a Node script can ask... without
 * importing this file's MathLive/JSXGraph-touching components, which
 * crash outside a browser... updating both by hand").
 *
 * Each lesson currently has exactly one compatible dynamic family, so a
 * simple map (lesson code -> widget kind) is enough — this becomes a real
 * "ask which family is active, then pick a widget" dispatch only once a
 * lesson genuinely offers more than one, which none do yet (CLAUDE.md:
 * don't build for a case that doesn't exist).
 */

export type DynamicWidgetKind =
  | "triangle"
  | "equation-steps"
  | "numeric"
  | "number-set"
  | "number-line"
  | "fraction"
  | "power-equation"
  | "expression"
  | "point-placement";

export const DYNAMIC_WIDGET_KIND_BY_LESSON: Record<string, DynamicWidgetKind> = {
  "HF-MAT-C-17-07": "triangle",
  "HF-MAT-C-05-06": "equation-steps",
  "HF-MAT-C-01-01": "number-set",
  "HF-MAT-C-01-02": "number-line",
  "HF-MAT-C-01-03": "numeric",
  "HF-MAT-C-01-04": "numeric",
  "HF-MAT-C-01-05": "numeric",
  "HF-MAT-C-01-06": "numeric",
  "HF-MAT-C-01-07": "numeric",
  "HF-MAT-C-02-01": "fraction",
  "HF-MAT-C-02-02": "fraction",
  "HF-MAT-C-02-03": "fraction",
  "HF-MAT-C-02-04": "fraction",
  "HF-MAT-C-02-05": "fraction",
  "HF-MAT-C-02-06": "fraction",
  "HF-MAT-C-02-07": "fraction",
  "HF-MAT-C-03-01": "numeric",
  "HF-MAT-C-03-02": "numeric",
  "HF-MAT-C-03-03": "numeric",
  "HF-MAT-C-03-04": "numeric",
  "HF-MAT-C-03-05": "numeric",
  "HF-MAT-C-03-06": "power-equation",
  "HF-MAT-C-03-07": "numeric",
  "HF-MAT-C-04-01": "numeric",
  "HF-MAT-C-04-02": "numeric",
  "HF-MAT-C-04-03": "expression",
  "HF-MAT-C-04-04": "expression",
  "HF-MAT-C-04-05": "expression",
  "HF-MAT-C-04-06": "expression",
  "HF-MAT-C-04-07": "numeric",
  "HF-MAT-C-05-01": "numeric",
  "HF-MAT-C-05-02": "numeric",
  "HF-MAT-C-05-04": "numeric",
  "HF-MAT-C-05-05": "numeric",
  "HF-MAT-C-05-07": "numeric",
  "HF-MAT-C-05-08": "numeric",
  "HF-MAT-C-05-09": "numeric",
  "HF-MAT-C-05-10": "numeric",
  "HF-MAT-C-05-11": "numeric",
  "HF-MAT-C-05-13": "numeric",
  "HF-MAT-C-06-01": "numeric",
  "HF-MAT-C-06-02": "numeric",
  "HF-MAT-C-06-03": "expression",
  "HF-MAT-C-06-04": "expression",
  "HF-MAT-C-06-05": "expression",
  "HF-MAT-C-06-06": "expression",
  "HF-MAT-C-07-01": "numeric",
  "HF-MAT-C-07-02": "numeric",
  "HF-MAT-C-07-03": "numeric",
  "HF-MAT-C-07-04": "numeric",
  "HF-MAT-C-07-05": "numeric",
  "HF-MAT-C-07-06": "numeric",
  "HF-MAT-C-07-07": "numeric",
  "HF-MAT-C-07-08": "numeric",
  "HF-MAT-C-07-09": "numeric",
  "HF-MAT-C-07-10": "numeric",
  "HF-MAT-C-08-01": "numeric",
  "HF-MAT-C-08-02": "numeric",
  "HF-MAT-C-08-03": "numeric",
  "HF-MAT-C-08-04": "numeric",
  "HF-MAT-C-08-05": "numeric",
  "HF-MAT-C-08-06": "numeric",
  "HF-MAT-C-08-07": "numeric",
  "HF-MAT-C-08-08": "numeric",
  "HF-MAT-C-08-09": "numeric",
  "HF-MAT-C-08-10": "numeric",
  "HF-MAT-C-09-03": "numeric",
  "HF-MAT-C-09-04": "point-placement",
  "HF-MAT-C-09-05": "numeric",
  "HF-MAT-C-09-06": "numeric",
  "HF-MAT-C-09-07": "point-placement",
  "HF-MAT-C-09-08": "numeric",
  "HF-MAT-C-09-09": "numeric",
  "HF-MAT-C-09-10": "numeric",
  "HF-MAT-C-09-11": "numeric",
  "HF-MAT-C-09-12": "numeric",
  "HF-MAT-C-09-13": "numeric",
  "HF-MAT-C-10-01": "expression",
  "HF-MAT-C-10-02": "numeric",
  "HF-MAT-C-10-03": "numeric",
  "HF-MAT-C-10-04": "numeric",
  "HF-MAT-C-10-05": "numeric",
  "HF-MAT-C-10-06": "numeric",
  "HF-MAT-C-10-07": "expression",
  "HF-MAT-C-10-08": "numeric",
  "HF-MAT-C-10-09": "expression",
  "HF-MAT-C-10-10": "expression",
  "HF-MAT-C-10-11": "point-placement",
  "HF-MAT-C-10-12": "numeric",
  "HF-MAT-C-10-13": "numeric",
  "HF-MAT-C-10-14": "numeric",
  "HF-MAT-C-10-15": "numeric",
  "HF-MAT-C-10-16": "numeric",
  "HF-MAT-C-10-17": "numeric",
  "HF-MAT-C-10-18": "numeric",
  "HF-MAT-C-11-01": "expression",
  "HF-MAT-C-11-02": "numeric",
  "HF-MAT-C-11-03": "expression",
  "HF-MAT-C-11-04": "numeric",
  "HF-MAT-C-11-05": "numeric",
  "HF-MAT-C-11-06": "numeric",
  "HF-MAT-C-11-07": "numeric",
  "HF-MAT-C-11-08": "point-placement",
  "HF-MAT-C-11-09": "numeric",
  "HF-MAT-C-11-10": "numeric",
  "HF-MAT-C-11-11": "expression",
  "HF-MAT-C-11-12": "numeric",
  "HF-MAT-C-11-13": "numeric",
  "HF-MAT-C-11-14": "numeric",
  "HF-MAT-C-11-15": "numeric",
  "HF-MAT-C-11-16": "numeric",
  "HF-MAT-C-11-17": "numeric",
  "HF-MAT-C-11-18": "numeric",
  "HF-MAT-C-11-19": "expression",
  "HF-MAT-C-11-20": "expression",
  "HF-MAT-C-11-21": "expression",
  "HF-MAT-C-12-01": "numeric",
  "HF-MAT-C-12-02": "numeric",
  "HF-MAT-C-12-03": "numeric",
  "HF-MAT-C-12-04": "numeric",
  "HF-MAT-C-12-05": "numeric",
  "HF-MAT-C-12-06": "numeric",
  "HF-MAT-C-13-01": "numeric",
  "HF-MAT-C-13-02": "point-placement",
  "HF-MAT-C-13-03": "numeric",
  "HF-MAT-C-13-04": "numeric",
  "HF-MAT-C-13-05": "numeric",
  "HF-MAT-C-13-06": "numeric",
  "HF-MAT-C-13-07": "numeric",
  "HF-MAT-C-13-08": "numeric",
  "HF-MAT-C-13-09": "numeric",
  "HF-MAT-C-13-10": "numeric",
  "HF-MAT-C-13-11": "numeric",
  "HF-MAT-C-13-12": "numeric",
  "HF-MAT-C-14-01": "numeric",
  "HF-MAT-C-14-02": "numeric",
  "HF-MAT-C-14-03": "numeric",
  "HF-MAT-C-14-04": "numeric",
  "HF-MAT-C-14-05": "numeric",
  "HF-MAT-C-14-07": "numeric",
  "HF-MAT-C-14-08": "numeric",
  "HF-MAT-C-14-09": "numeric",
  "HF-MAT-C-14-10": "numeric",
  "HF-MAT-C-14-11": "numeric",
  "HF-MAT-C-14-12": "numeric",
  "HF-MAT-C-14-13": "numeric",
  "HF-MAT-C-14-14": "numeric",
  "HF-MAT-C-14-15": "numeric",
  "HF-MAT-C-15-01": "numeric",
  "HF-MAT-C-15-02": "numeric",
  "HF-MAT-C-15-03": "numeric",
  "HF-MAT-C-15-04": "numeric",
  "HF-MAT-C-15-05": "numeric",
  "HF-MAT-C-15-06": "numeric",
  "HF-MAT-C-16-01": "numeric",
  "HF-MAT-C-16-02": "numeric",
  "HF-MAT-C-16-04": "numeric",
  "HF-MAT-C-16-05": "numeric",
  "HF-MAT-C-16-06": "numeric",
  "HF-MAT-C-16-07": "numeric",
};

export const DYNAMIC_WIDGET_LESSON_CODES: readonly string[] = Object.keys(DYNAMIC_WIDGET_KIND_BY_LESSON);

/** Which widget KINDS actually thread a `mode` prop through to
 * `getOrCreateActiveInstance` (see dynamic-lesson-widgets.ts's own
 * `isModeAwareWidget`) — plain kind strings, not component references, so
 * this stays importable from a plain Node script too. */
export const MODE_AWARE_WIDGET_KINDS: ReadonlySet<DynamicWidgetKind> = new Set(["numeric", "fraction", "equation-steps", "expression"]);
