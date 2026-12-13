# Shared statistical visualization capability — design

## Intent and why

Chapters 19 (Ugrupperet statistik) and 20 (Grupperet statistik) each have a
documented, ledger-tracked gap: 8 lessons total (HF-MAT-C-19-06, 19-17,
19-18, 19-21, 20-01, 20-09, 20-10, 20-16) teach reading or constructing a
søjlediagram, boksplot, histogram or sumkurve, but the platform has never
had a rendering widget for any of the four — the gap was worked around by
describing the chart in Danish prose text instead of drawing it. Separately,
4 already-approved, already-shipped families (`statistics-boxplot.
read-and-interpret.v1`, `.compare-two.v1`, `grouped-stats.histogram-read.v1`,
`.sumkurve-interpolate.v1`) present the *same* four chart types as plain
text for the same reason, even though they already carry everything a
visual needs (a five-number summary, interval boundaries + frequencies, a
cumulative curve).

This is the concrete pilot for the "Curriculum Development Acceleration"
directive: build the chart-rendering capability once, reuse it across 8
(or up to 16) lessons via configuration, rather than once per lesson.

## Goals

- One shared, typed statistical chart data model + one rendering
  component family (reusing the existing `MathBoard`/JSXGraph
  infrastructure — no new charting dependency) that covers all four chart
  types: søjlediagram, histogram, boksplot, sumkurve.
- Read/interpret support: axis reading, element selection, distribution
  comparison, quartile/median reading, cumulative-frequency reading,
  percentage interpretation — without ever leaking the answer through a
  label, tooltip or the accessible DOM.
- Genuine construction for HF-MAT-C-19-18 (position min/Q1/median/Q3/max)
  and HF-MAT-C-20-10 (plot cumulative points at each boundary), with real
  drag/click/touch/keyboard interaction and an accessible non-pointer
  input path, graded against the actual constructed object server-side.
- Wire the same shared visual into the 4 existing families (Phase 4) with
  zero change to their familyId, params shape, or grading.
- Correct statistics: discrete bars vs. continuous intervals, unequal
  interval widths, ordered quartiles, nondecreasing cumulative curves,
  zero-frequency intervals, axis scaling, prompt/visual/answer/explanation
  consistency.

## Non-goals / anti-goals

- Not a general-purpose chart editor. No chart types beyond the four the
  curriculum actually needs.
- Not a second charting engine — everything renders through the existing
  `MathBoard` (JSXGraph) component and its `graph-helpers.ts`, extended
  with new drawing primitives only where none exist yet (bars, box-and-
  whisker, a piecewise-linear cumulative curve).
- Not a rebuild of the 4 existing families — their `familyId`,
  `generateParams`/`validateParams`/`buildAnswerKey`/grading stay
  untouched; only a visual-aid dispatch entry is added.
- Does not force a numeric/constructed answer onto a lesson whose real
  objective is conceptual or tool-literacy. HF-MAT-C-19-21 ("digitale
  værktøjer") stays content-only even after the widget exists — a chart
  component is necessary but not sufficient for that lesson's actual
  learning objective (operating a real digital tool), so it is explicitly
  excluded from getting a new graded family in this pilot. HF-MAT-C-19-06,
  19-17, 20-01, 20-09, 20-16 are read individually against their own
  manuscript during implementation (Phase 3b below) — each gets a new
  family only if its own `laeringsmaal` names a genuine gradable
  reading/identification skill the shared visual can carry; otherwise it
  stays content-only, same as every other honest content-only lesson on
  the platform.

## Constraints

- Reuse `src/components/math-board/MathBoard.tsx` + `graph-helpers.ts` —
  do not introduce a new rendering library.
- Reuse the existing familyId → visual-aid dispatch
  (`src/components/lessons/generated-exercise-visual-aids.tsx`) — the same
  mechanism already serving `UnitCircleDiagram`, `SingleFunctionGraphBoard`,
  etc.
- Reuse the existing `AnswerField` union (`src/lib/curriculum-pipeline/
  answer-kinds.ts`); `OrderedListField` (`{ kind: "ordered_list"; expected:
  AnswerField[] }`) already exists and is exactly the right shape for both
  constructions — no new answer-kind needed.
- New widget kinds go through `dynamic-widget-kinds.ts`, same as every
  prior family (never edit the React component map or a second lesson-code
  list directly).
- Every new family goes through the existing `verifyFamilyMathematics` gate
  and the free Claude-Code-review path before production approval — no
  exception for this pilot.
- Risk-tiered verification per `CLAUDE.md`: this touches a shared
  component (`src/components/lessons/`, `math-board/`) — `tsc` + a real
  isolated e2e spec on the new widget is required, not unit tests alone.
- No DB migration. No change to student-facing data for the 4 lessons
  (19-19, 19-20 and their siblings) whose families already have real
  usage — this pilot only changes how their existing params are *drawn*,
  not what they ask or how they're graded.

## Approaches considered

1. **One generic "statistical chart" component with a discriminated-union
   spec** (bar | histogram | boxplot | sumkurve), built on `MathBoard`,
   read-only in phase 1-2, extended with drag handles in phase 3 for the
   two construction lessons. *(chosen)*
2. **Four separate components, one per chart type, sharing only axis-
   drawing helpers.** Simpler per-component code, but directly repeats the
   "one capability, many configurations" mistake the parent directive is
   trying to move away from — four near-identical components instead of
   one configured four ways.
3. **A fully generic, declarative chart-spec DSL usable by any future
   chart need (bubble charts, scatter plots, etc.), anticipating Math B/A.**
   Rejected now: no current lesson needs a 5th chart type, and the parent
   directive's own §12 explicitly warns against building a generic system
   for a hypothetical future requirement. Revisit only if/when a concrete
   future lesson needs a 5th type.

Approach 1 chosen: it is the smallest shared abstraction that actually
covers the four real, curriculum-named chart types, matches the existing
`getGeneratedExerciseVisualAid` dispatch pattern exactly, and leaves room
to add a 5th chart type later the same way `UnitCircleDiagram` was added
without redesigning the dispatch.

## Decided

- Shared types module: a small `src/lib/math/statistical-chart-data.ts`
  lifting the shapes that already exist inline in the 4 families
  (`FiveNumberSummary`, an interval-based histogram shape, a piecewise
  cumulative-curve shape, a bar-chart category/count shape) to one place,
  imported by both the families and the new rendering component — not a
  new model invented from scratch, a named version of what already exists.
- One rendering component, `StatisticalChartBoard.tsx` (or the builder's
  own equally-clear name), under `src/components/lessons/`, dispatched
  from `generated-exercise-visual-aids.tsx` by familyId exactly like every
  existing visual.
- Phase sequencing, in order, each independently verified and committed
  before the next starts (per the parent directive's §8/§9 — targeted
  verification while iterating, full suite at the milestone):
  1. Shared data model + read-only rendering for all four chart types.
  2. Wire the shared visual into the 4 existing families (Phase 4 in the
     user's own numbering) — immediate payoff, zero new families, proves
     the capability is genuinely reusable before any new family is built.
  3. Construction family for HF-MAT-C-19-18 (boxplot) and HF-MAT-C-20-10
     (sumkurve) — new families, new drag-based widget kind(s), server-side
     validation of the constructed object (not click-matching).
  4. Per-lesson investigation of HF-MAT-C-19-06/19-17/20-01/20-09/20-16
     against their own manuscript — a new family only where a genuine
     gradable skill exists; otherwise documented as honest content-only,
     same bar every other chapter has been held to.
- Accessibility: every interactive chart element needs a non-pointer path
  (keyboard-navigable selection/adjustment, same convention
  `GeneratedPointPlacementExercise.tsx`'s nudge-buttons already
  established for drag-based answers) and must not expose the target
  value through `aria-label`/title text a screen reader would read as the
  answer.

## What's left to the builder

- Exact prop/type names for `StatisticalChartBoard` and
  `statistical-chart-data.ts`.
- Exact new `DynamicWidgetKind` value(s) for the two construction lessons
  (e.g. `"boxplot-construct"`, `"sumkurve-construct"`, or one shared
  `"ordered-list-construct"` kind if the two constructions turn out
  structurally identical once built — decide from the real code, not in
  advance).
- Whether histogram/bar-chart construction (mentioned as conditional in
  the user's Phase 3) is justified for any of the Phase-4 lessons once
  their manuscripts are actually read — default to no unless a manuscript
  clearly asks for it.
- New JSXGraph drawing primitives needed in `graph-helpers.ts` (bar
  rectangles, box-and-whisker glyph, piecewise cumulative line) — add only
  what phase 1 actually needs, following that file's existing per-primitive
  function style.
- Test file naming/placement — follow the established
  `tests/chapterNN-*.test.ts` convention for the two new families; a new
  `tests/statistical-chart-board.test.ts` (or similar) for the shared
  rendering/data-model logic itself.

## Verification plan

- Phase 1-2: `tsc`, unit tests on the new data-model module, a real
  isolated e2e spec opening a lesson that now shows a real chart (one of
  the 4 Phase-4 families) and confirming the chart renders with correct
  values — not just that the component mounts.
- Phase 3: unit tests for the two new families (same `checkFamily`-style
  harness convention), a dedicated e2e spec driving the actual drag/
  keyboard construction interaction end to end, server-side grading
  verified against a genuinely-wrong constructed object (not just the
  correct one).
- Full suite (`tsc`, lint, `npm test`, build, `test:e2e:isolated`) once at
  the end of this pilot, per the repo's own risk-tiered policy — not after
  every intermediate phase.
- Coverage report regenerated at the end; ledger + SESSION_HANDOVER.md
  updated with before/after numbers and the per-lesson Phase-3b
  decisions (new family vs. honest content-only), then commit and push
  under the standing authorization.
