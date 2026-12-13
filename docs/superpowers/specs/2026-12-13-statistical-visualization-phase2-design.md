# Statistical visualization, Phase 2 — design

## Intent and why

Phase 1 (commit `49f4d81`) gave the 4 existing boxplot/histogram/sumkurve families a real
rendered chart instead of a text description, with zero change to their `familyId`, params, or
grading. The user's follow-up directive (2026-12-13, "PHASE 2 AND EDUCATIONAL CORRECTION")
inspected that result and found the chart is currently decorative: every family's `buildPromptDa`
still spells out the full numeric data the chart now draws, so a student never actually needs to
read the figure. This phase closes that gap, fixes a real chart-semantics bug (histogram bar
height), and extends the same shared infrastructure to construction (draw, don't just read) and to
3 more lessons whose manuscripts turn out to have a genuine chart-reading skill the prior audit
didn't have a chart to test.

## Goals

1. For the 4 existing families, keep only the givens a student genuinely cannot derive by reading
   the chart; remove the rest from `buildPromptDa`.
2. Fix histogram bar height: the one family that renders a histogram (`grouped-stats.histogram-
   read.v1`) always generates equal-width intervals, and its manuscript (HF-MAT-C-20-08, -09, -16)
   calls the bar height a frequency *percent*, not a density. Render height = frequency for
   equal-width data (matches every live use today); keep density available for a genuinely
   unequal-width case, should one ever exist. Add real axis labels (unit-bearing x-label per
   family; a derived, chart-kind-appropriate y-label) in place of the generic "x"/"y" `drawAxes`
   already falls back to.
3. Strengthen `statistical-chart-data.ts`'s own validation: non-finite values, mismatched array
   lengths, negative frequencies, cumulative percents outside [0,100] — all rejected with a clear
   `Error`, matching the existing `boxplotGeometry`/`histogramBars` pattern (already throws on
   out-of-order/non-increasing input).
4. Genuine construction for HF-MAT-C-19-18 (draw a boxplot from a given udvidet kvartilsæt) and
   HF-MAT-C-20-10 (plot a sumkurve's points from a given interval/frequency table) — real drag,
   with the project's established keyboard-nudge accessible alternative, graded server-side
   against the actual constructed positions.
5. Close the 6-lesson investigation the user named, each against its own manuscript objective, not
   a template: build a new family only where a lesson's own objective is a genuine, chart-testable
   reading/construction/classification skill distinct from what the 4+2 families above already
   cover; otherwise leave it content-only and say why.

## Non-goals / anti-goals

- Not rebuilding `StatisticalChartBoard`, `statistical-chart-data.ts`, or `MathBoard`/JSXGraph
  infrastructure — Phase 1's architecture is confirmed and extended, not replaced.
- Not building a general-purpose chart editor. Construction is scoped to exactly the two named
  lessons, with exactly the manipulation each one's own manuscript teaches.
- Not forcing every lesson in chapters 19-20 to get a numeric family. A lesson whose real skill is
  vocabulary, software-tool literacy, or a concept with no distinct testable reading beyond what an
  existing family already drills stays content-only — same standing rule the 2026-12-12 audit
  already established for the other ~29 lessons in this pattern.

## Constraints

- No change to any of the 4 existing families' `familyId`, `generatorVersion`, or params shape —
  only `buildPromptDa`/`buildHintsDa`/explanatory text, and (for histogram) the shared renderer.
- Every new/changed answer must still grade through the existing `AnswerField`/`gradeAnswerField`
  machinery (`decimal`, `categorical`, `ordered_list`) — no new answer-kind.
- Construction widgets reuse `MathBoard` + `graph-helpers.ts` (`drawDraggablePoint` et al.) exactly
  as `GeneratedPointPlacementExercise.tsx` already does for `coordinate-system.plot-point.v1`
  (mouse-drag, snap-to-grid, keyboard nudge buttons as the guaranteed-accessible path) — not a new
  interaction model.
- Every new family is registered in `families/index.ts` exactly like every existing one (one
  `registerFamily(...)` call, no parallel registry).
- Per CLAUDE.md: targeted `tsc`/unit tests per task; one full `test:e2e:isolated` run per plan
  milestone, not per task.

## Approaches considered

One plan vs. several: the directive's own 5 numbered sections split cleanly into 3 independently
shippable, independently testable units with no interface dependency between them beyond the
already-stable `StatisticalChartBoard`/`statistical-chart-data.ts` surface from Phase 1. Writing one
plan for all of it would violate writing-plans' own scope-check ("a plan several times longer than
the spec it implements is a transcript, not a plan") and make a single mid-sized mistake block all
of sections 1-4. **Decided: 3 sequential plans**, each with its own review/commit/push milestone:

- **Plan A** — directive §1 (remove data leaks) + §2 (histogram semantics, axis labels, validation).
  Pure data/text/rendering changes to code that already exists; no new family, no new UI.
- **Plan B** — directive §3: construction for HF-MAT-C-19-18 and HF-MAT-C-20-10. New interactive
  components + 2 new families + widget-kind wiring.
- **Plan C** — directive §4: the 6-lesson investigation (1 genuinely new rendering kind — discrete
  bar chart — plus up to 3 new families, the rest ruled content-only with the manuscript quote
  backing the ruling).

Each plan gets its own `writing-plans` document and its own `executing-plans` pass (self-review, no
subagent tool this session — same constraint and same fallback as Phase 1).

## Investigation findings this design is built on

**Directive's HF-MAT-C-20-10 title is wrong, but the ruling is "build it anyway," not "stop and
ask."** The directive calls it "Konstruktion af sumkurve." The actual manuscript
(`Mathhub_Complete_Curriculum_Package/lessons/20.json`) titles it "Hvad er en sumkurve?" ("What is a
sumkurve?") with an objective framed as conceptual understanding ("skal kunne forklare, hvordan
sumkurven opbygges ud fra intervalgrænser og kumulerede frekvenser"). But its own teaching
manuscript walks through building the curve point-by-point from a frequency table ("Jeg placerer
punktet... Nu forbinder jeg punkterne med rette linjestykker") — explaining *how it's built* IS the
lesson's content, and building one is a direct, faithful way to assess that understanding. Proceeding
with construction for this lesson, under its real title.

**The 4 existing families' redundant givens, concretely:**
- `statistics-boxplot.read-and-interpret.v1` / `.compare-two.v1`: `buildPromptDa` spells out all 5
  summary values as text (`"min=X, Q1=Y, ..."`) even though the chart now renders them with
  symbolic (never numeric) landmark labels. Fix: drop the text summary; the chart is the only
  source. The two-class compare family's dataset *topic* sentence ("rejsetider for to klasser")
  stays — that's framing, not data.
- `grouped-stats.histogram-read.v1`: `buildPromptDa` spells out the full interval:frequency table
  as text. Fix: drop it — the chart (once given real axis labels and correct frequency-percent
  height) carries the same information, legitimately requiring a read.
- `grouped-stats.sumkurve-interpolate.v1`: `buildPromptDa` spells out every boundary/cumulative-
  percent point as exact text coordinates. This one is different: the lesson's skill is *linear
  interpolation between two known points*, and the grading tolerance (0.2, 1 decimal place) assumes
  exact input coordinates — reading an approximate value off a chart's gridlines cannot reproduce
  that precision honestly. **Ruling: keep the text coordinates for this family** (they are the
  "genuinely necessary given" the directive's own §1 asks to preserve) but still show the chart as
  reinforcement, and fix its axis labels so the chart is a legible companion, not provide the only
  path to the numbers. This is the one family in scope where the chart stays a reinforcing visual
  rather than becoming the sole source — recorded here, not silently decided during execution.

**Histogram height, concretely:** `histogramBars`'s general `density = frequency/width` is
mathematically correct for unequal-width intervals, but every live histogram-producing family
(`histogram-read`, `sumkurve-interpolate`'s own curve) generates boundaries with a single constant
`width` — i.e. always equal-width in production today. The manuscript (HF-MAT-C-20-08/-09/-16) calls
the bar height "frekvens i procent" directly. Rendering `density` today silently shows the wrong
number (e.g. `40/10=4` where the manuscript says `40%`). Fix: detect equal-width and render raw
frequency in that case; keep `density` for a genuinely unequal-width spec (none exist yet, but nothing
in the data model should make that impossible later).

**The 6-lesson investigation, concretely** (manuscript objectives read in full from
`Mathhub_Complete_Curriculum_Package/lessons/{19,20}.json`):

| Lesson | Title | Verdict |
|---|---|---|
| HF-MAT-C-19-06 | Søjlediagram | **New family.** Genuine discrete bar-chart reading skill (read a bar's height as hyppighed/frekvens, find the mode, find a "≥ N" share) with no existing family or rendering kind. Needs a new `StatisticalChartSpec` "bar" kind. |
| HF-MAT-C-19-17 | Hvad er et boksplot? | **Content-only, confirmed.** Purely definitional ("identify the box's limits/median line"); `statistics-boxplot.read-and-interpret.v1` (borrowed via `compatibleFamilyIds`) already drills the identical reading skill one lesson later at 19-19. No distinct skill to add. |
| HF-MAT-C-19-21 | Statistik med digitale værktøjer | **Content-only, confirmed** (user explicitly flagged this one as missing from the prior deferred list). Objective is operating an actual digital tool (software) and knowing it may use a different quartile convention — a rendered JSXGraph chart cannot teach or test that; identical reasoning to the pre-existing ruling on this lesson's siblings. |
| HF-MAT-C-20-01 | Hvad er grupperede observationer? | **Content-only, confirmed.** Purely conceptual (why/when to group raw data into intervals, what's lost). No reading/construction/classification skill distinct from `grouped-stats.interval-table.v1` (already approved, already covers this chapter's numeric skills). |
| HF-MAT-C-20-09 | Forskellen mellem histogram og søjlediagram | **New family.** Genuine classification skill: given a chart, say whether it's a søjlediagram or a histogram, and why (discrete value vs. continuous interval). Reuses the new bar-chart kind (19-06) and the existing histogram kind — no 3rd rendering kind needed. |
| HF-MAT-C-20-16 | Undersøgelse af statistiske påstande | **New family.** Genuine, substantial skill: evaluate a true/false claim against a histogram+sumkurve pair built from the *same* underlying frequency table (interval-frequency claims, cumulative-percent claims, and the manuscript's own named trap — "mean = median because the median is X" is false, mean needs the interval-midpoint calculation). Reuses both existing rendering kinds with one shared, internally-consistent data set. |

## Decided

- 3 plans (A/B/C above), executed in order, each independently committed/pushed at its own milestone.
- Histogram height: add a pure `histogramHeightMode(data): "frequency" | "density"` to
  `statistical-chart-data.ts` (equal-width ⇒ `"frequency"`); `StatisticalChartBoard` picks the bar's
  rendered height and y-axis label from that, not from a per-family flag.
  `HistogramBar` gains a `frequency` field alongside the existing `density`.
- Axis labels: add a required `xLabel: string` to every `StatisticalChartSpec` variant (each family
  supplies its own unit-bearing text, e.g. `"Rejsetid (minutter)"`); y-axis label is derived from
  chart kind (histogram → `"Frekvens (%)"` or `"Frekvens"` depending on `histogramHeightMode`;
  sumkurve → `"Kumuleret frekvens (%)"`; bar → `"Hyppighed"`/`"Frekvens (%)"` per family; boxplot's
  y-axis carries no statistical meaning — matches the manuscript's own "boksens højde... er ikke en
  statistisk størrelse" — so it keeps `drawAxes`'s existing generic default, not a new label).
- `sumkurve-interpolate.v1` keeps its exact text coordinates (ruling above) — only its chart gets a
  real axis-label fix in this phase, not a prompt change.
- New discrete-bar `StatisticalChartSpec` kind (`"bar"`) with its own small pure geometry helper in
  `statistical-chart-data.ts`, mirroring `histogramBars`'s validation style.
- Construction (Plan B) stays OUT of `StatisticalChartBoard` (that component stays the read-only
  renderer the generic visual-aid dispatch calls). Each construction lesson gets its own small
  widget component, modeled line-for-line on `GeneratedPointPlacementExercise.tsx`'s structure
  (mouse-drag + 4-way keyboard nudge, `ordered_list` submission through the existing
  `submitGeneratedSingleAnswer` action), reusing `statistical-chart-data.ts`'s pure geometry only for
  validating the final shape, not for driving the live drag rendering (which JSXGraph's own
  point-object dependency graph already handles — segments/polygons built from the live point
  objects redraw themselves automatically on drag, the same mechanism `drawBoxplotAt` already uses
  for its fixed points, just with `fixed: false`).
- `drawDraggablePoint` (graph-helpers.ts) gets one small additive option, `lockY?: number` (or
  equivalent), so a boxplot-construction point can be dragged along the number line without
  drifting vertically — a 1-line addition to an existing, already-reused helper, not a new drawing
  primitive.

## What's left to the builder

- Plan A's exact wording for each trimmed `buildPromptDa` (the design above fixes *what* stays and
  *why*; the exact Danish sentence is the plan/implementation's call, matching each family's
  existing voice).
- Plan B's exact initial point positions on each construction board (e.g., boxplot's 5 points'
  starting x before the student drags them) and the exact submit-tolerance numbers (small integers,
  since every underlying target value in these two families' generators is already an integer).
- Plan C's exact claim templates for HF-MAT-C-20-16 and exact bar-chart template wording for 19-06/
  20-09 — the design above fixes which skills are genuine and which charts/kinds they reuse; the
  literal Danish prompts are implementation detail.

## Verification plan

Per plan: targeted `tsc --noEmit` + the relevant `node:test` file(s) per task; one
`npm run test:e2e:isolated` run at that plan's own milestone (touches
`src/components/lessons/`, so required per CLAUDE.md's own risk policy); self-review final pass
(no subagent tool this session, same as Phase 1). Ledger/SESSION_HANDOVER.md/coverage-report
updated once, after Plan C closes out the full directive — not after each plan, per the directive's
own "group related changes into coherent batches."
