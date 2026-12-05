# Mathhub — Session Handover

**Read this file first in any new session.** It is the single, current entry point. Everything
else in `docs/mathhub-master-prompt/` is historical detail — reuse it, don't re-derive it, but
don't trust its headline numbers over this file or `MATHHUB_IMPLEMENTATION_LEDGER.md`'s own
latest entries, which are the two living documents updated every session.

Last verified: **2026-12-05**. This session (commits `74f5f9a`..`HEAD`, all pushed under the
standing `CLAUDE.md` commit/push authorization added this session): Priority G batches 5–6;
chapter 10 lesson-context authorship (18/18) with 2 family-reuse extensions; 2 new approved
exercise families; chapter 17 intro/unit-circle contexts (7/20); then, per a new standing
"ENGINEERING EFFICIENCY AND ARCHITECTURE CORRECTION DIRECTIVE" that supersedes sequencing and
pauses curriculum expansion — a real numberline visual for static exercises, a shared
familyId→visual-aid registry, the 6 Priority-G scripts consolidated into one migration engine, an
automated per-lesson coverage report, and the long-known `ChapterPlayer.tsx` render-loop bug
fixed; then, per a follow-up "ARCHITECTURE CORRECTION CONTINUATION" directive — migration-engine
writes now atomic (`db.batch`, since `neon-http`'s `db.transaction()` doesn't exist), CLAUDE.md
split into a concise active file plus `ENGINEERING_PHILOSOPHY.md`, the number-line exercise widget
made genuinely interactive (drag/click/keyboard/nudge-buttons, real-browser-verified via
Playwright), then an audit confirming the other 8 generated widgets already use domain-appropriate
real interactions (resuming curriculum expansion per that directive's own §8); resumed by seeding
real worked-example+reasoning-check content for the 4 lessons that were already family-ready
(HF-MAT-C-10-06/08/13/15 — a new, more direct `runFreshLessonSeedBatch` pattern in
migration-engine.ts) and teaching the coverage report to recognize the dynamic-family completion
path it previously couldn't see; then, per a follow-up **"CONTINUED IMPLEMENTATION" directive —
chapter 10 is now fully complete (18/18 functionally ready)**: completed HF-MAT-C-10-02/03/05
(already-approved families, just needed content); re-reviewed and approved `number-line.integer-
arithmetic.v1` (its prior approval had gone genuinely stale from a real misconception-hook addition
in an earlier session, never re-approved since — now fixed, see the ledger); built the 11 remaining
chapter-10 families (8 genuinely new, 2 via reuse-extension of existing families across lessons/
chapters, 1 deliberately NOT a dynamic family — see the ledger for the full reuse-vs-new reasoning
per lesson); found and fixed 2 real bugs during review (a display string leaking its internal
parse-friendly form to students; a misconception hook that only matched one exact string format,
not symbolic equivalence) with a regression test added for the second; brought
`GeneratedExpressionExercise.tsx` up to parity with `GeneratedNumericExercise.tsx` (remediation/
misconception feedback, prerequisite detour, Demonstrate-mode awareness — all previously missing,
which meant every `ExpressionField` family's misconception hook could never reach a real student
through that widget); replaced the hand-duplicated `dynamic-widget-lesson-codes.ts` with one
browser-independent typed source (`dynamic-widget-kinds.ts`) consumed by both the real widget map
and `coverage-report.ts`; seeded real worked-example+reasoning-check content for all 11 lessons
(10 via `runFreshLessonSeedBatch`, 1 via a one-off manual insert for HF-MAT-C-10-09 specifically
because it already carries real student completion history on a legacy block — documented in that
script, never touched); formalized the risk-based verification policy directly in `CLAUDE.md`. See
the ledger's own matching entries for detail; this file stays the short version.

## What this is

Mathhub is a Next.js (App Router) + TypeScript platform teaching the full Danish HF Matematik C
curriculum (287 lessons across 24 `hovedemner`). Postgres (Neon) via Drizzle ORM. The guiding
spec is `/Users/magnus1970/Downloads/MATHHUB_ULTIMATE_MASTER_PROMPT_V3.md` (not checked into the
repo) plus every directive layered on top of it since, each recorded in the ledger as it's acted
on. `CLAUDE.md`'s own "MatematikHub — Project-Specific Context" section has the stack/safety
specifics (its generic engineering-philosophy content now lives separately in
`ENGINEERING_PHILOSOPHY.md`, moved there 2026-12-05 to cut per-session context cost); this file
has the status and the next steps.

## Read order to get oriented

1. This file.
2. `CLAUDE.md`'s last section ("MatematikHub — Project-Specific Context").
3. `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md` — read its **last ~600 lines**
   (search for `## Exact next development action` and `## Known Limitations Backlog`), not the
   whole 4000+-line file. The full file is the project's real history, kept append-only; recent
   sessions' work is always nearest the end.
4. `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_ROADMAP.md` for the longer-horizon phase
   sequence, keeping in mind its own "Correction" notes at the top supersede its body.

Do not re-read the whole ledger before acting — it is written so that its tail alone is enough to
resume safely. Go deeper only when investigating something a tail section references.

## Current verified state

- **Tests**: 649/649 unit tests (`npm test`, +30 this session for the 11 new chapter-10 families —
  the shared `checkFamily` harness extended to the 5 new DecimalField families, plus targeted
  correctness/misconception tests for the 4 Categorical/Expression-answer ones that don't fit that
  harness's type), clean `npx tsc --noEmit`, clean `npm run lint`, clean `npm run build`. Full
  isolated-branch e2e suite: 87/91 on the first full run after the
  `GeneratedExpressionExercise.tsx`/`dynamic-lesson-widgets.ts` shared-architecture changes, all 4
  failures confirmed non-reproducing on an immediate isolated re-run (7/7 passed — see item 2
  below for the 2 that are new, now-documented flakes).
- **Database migrations**: `0030_swift_loners.sql` is the latest, applied to **both** production
  and the isolated test branch. Purely additive (one new table, two FK constraints).
- **Curriculum coverage** (real pipeline stage, not the `lessons.status` visibility flag — see
  `src/lib/curriculum-pipeline/status.ts`'s own top comment for why those are different things):

  | Chapter | Published | Chapter | Published |
  |---|---|---|---|
  | 01 Tal og grundlæggende regning | 7/7 ✅ | 13 Regression og matematisk modellering | 0/13 |
  | 02 Brøkregning | 7/7 ✅ | 14 Grundlæggende geometri | 2/15 |
  | 03 Potenser og rødder | 7/7 ✅ | 15 Ensvinklede trekanter | 0/6 |
  | 04 Algebra og bogstavregning | 7/7 ✅ | 16 Retvinklede trekanter og Pythagoras | 1/7 |
  | 05 Lineære ligninger | 13/13 ✅ | 17 Trigonometri | 0/20 (+1 awaiting review) |
  | 06 Formler og formelomskrivning | 6/6 ✅ | 18 Konstruktion af vilkårlige trekanter | 0/11 |
  | 07 Procentregning | 2/10 | 19 Ugrupperet statistik | 2/21 |
  | 08 Rentesregning | 0/10 | 20 Grupperet statistik | 0/16 |
  | 09 Funktionsforståelse | 1/13 | 21 Kombinatorik | 1/12 |
  | 10 Lineære funktioner | 2/18 | 22 Sandsynlighedsregning | 2/17 |
  | 11 Eksponentielle funktioner | 0/21 | 23 Matematiske metoder og eksamensforberedelse | 0/16 |
  | 12 Logaritmer | 0/6 | 24 Supplerende stof | 0/8 |

  **Total: 60/287 published, 1 awaiting review, 226 unprocessed, 0 draft, 0 validation_failed.**

  **Important: "published" here is pipeline stage (real, approved exercise content blocks exist),
  which is NOT the same axis as "Priority G migrated".** Chapters 05–06 show as fully published
  because their exercise families were generated and approved in an earlier effort ("Batch B",
  ledger). "Priority G" is a separate, later, narrower quality pass that removes duplicated
  generic `structured_task` blocks and adds a real worked-example + reasoning-check step —
  per the ledger's own "Exact next development action", chapters 01–06 (except HF-MAT-C-05-12,
  blocked on a never-built family — Known Limitations Backlog item 12) and HF-MAT-C-07-01 have now
  had this Priority G structural pass applied (six batches, 38 lessons total). Don't assume
  "published" in this table means "Priority G done" for chapters beyond 06 — check the ledger's
  Priority G batch history for that.
  The scattered 1–2-lesson counts in chapters 07–24 are the "representative lesson per domain"
  work (Priority B) — one proof-of-pattern lesson per mathematical domain, not a started-and-
  abandoned sweep of that chapter.
  Regenerate this table with `node --env-file=.env --import tsx tools/curriculum-pipeline/status-report.ts`
  (aggregate counts) — there is no committed per-chapter script; write one from
  `getLessonPipelineStage` (`src/lib/curriculum-pipeline/status.ts`) joined against `chapters` if
  you need the breakdown again.
  **A direct discovery pass across chapters 07/08/09 (full lesson-context coverage, no Priority G
  batch yet) found that every lesson in them besides the four already-migrated representative
  lessons has ONLY a `video` block — never seeded with Priority G's generic template at all. So
  Priority G's own conversion pattern has nothing left to find there**, and the real path forward
  for the 226 "unprocessed" lessons platform-wide is lesson-context authorship + new families +
  first-time content generation, not filler conversion.
- **Lesson-context coverage** (a separate, code-only axis from the table above —
  `tools/curriculum-pipeline/check-lesson-contexts.ts`): **105/287** lessons have an authored
  `ExerciseLessonContext` record. Chapters 01-10 fully covered; chapter 17 at 7/20 (intro +
  unit-circle sub-unit); 17-08 through 17-20 and chapters 11-16/18-24 remain.
  **Regenerate `tools/curriculum-pipeline/coverage-report.ts` for the real, current numbers rather
  than trusting any of these — it now reports `hasDynamicWidgetWired` and a derived
  `isFunctionallyReady` per lesson (worked example + reasoning check + real practice, via either
  the legacy "published" pipeline stage or a live dynamic-family widget) alongside the legacy
  `pipelineStage`, since the two can legitimately disagree** (confirmed: `getLessonPipelineStage`
  never recognizes a dynamic-family-only lesson as "published" — no DB row backs that synthesized
  step). Last run this session: **95/287 approved family, 60/287 published (legacy), 66/287
  functionally ready.** **Chapter 10 is now fully complete: 18/18 context, 18/18 approved family,
  18/18 functionally ready** — all 11 remaining families built+approved+seeded+wired this session
  (see the ledger's "CONTINUED IMPLEMENTATION" entry for the per-lesson reuse-vs-new reasoning).
  Chapter 10 is no longer the frontier — the next curriculum-expansion target is chapter 17
  (7/20 context) or chapters 11-16/18-24 (zero coverage), per "Exact next tasks" below.

## Safety requirements (do not relearn these the hard way)

- **Never run a database migration against production without the user's explicit, literal
  instruction to do so in that moment.** The auto-mode permission classifier blocks a bare
  `drizzle-kit migrate` outright (not just a confirmation prompt) because it resembles a
  destructive/unwanted action. The correct response is to stop and explain, not find a
  workaround — resolved in the past only once the user reviewed the staged migration file(s) and
  then typed the exact run command themselves.
- **Never run `npm run test:e2e` or anything Playwright against the real `DATABASE_URL`.** Always
  use `npm run test:e2e:isolated`, which refuses to run if `TEST_DATABASE_URL` is missing or
  resolves to the same Neon endpoint as `DATABASE_URL` (hostname comparison with `-pooler`
  stripped, in `tools/run-e2e-isolated.ts`). Production endpoint host starts `ep-wandering-cherry`;
  isolated branch host starts `ep-royal-pond`.
- **No paid AI API calls for ordinary content generation or debugging.** The deterministic
  pipeline (parameter generation, validation, formatting) and Claude Code's own free review path
  (`claude-code-review.ts`) cover routine work without touching the Anthropic API/credits. Only
  spend real API credits when a task explicitly calls for it and the user is aware.
- Every migration so far has been purely additive (new tables/columns/constraints, never a drop
  or a destructive rewrite) — keep it that way; flag before doing otherwise.

## Reusable systems index — where things live, before building something new

| System | Location | Reuse for |
|---|---|---|
| Exercise family registry + generation | `src/lib/exercise-generation/registry.ts`, `families/` (90 families), `generate-and-persist.ts` | Any new generated exercise type — register a family, don't build a parallel system |
| Dynamic widget wiring (which lessons have a generated-practice widget, and which kind) | `src/lib/lessons/dynamic-widget-kinds.ts` (plain data, Node-safe) → `src/components/lessons/dynamic-lesson-widgets.ts` (derives the real React-component map from it) | Wiring a new family's widget — add ONE entry to `dynamic-widget-kinds.ts`, never edit the component map or a second lesson-code list directly |
| Family approval / publication gate | `src/lib/exercise-generation/family-approval.ts` | Every family must pass this before serving to real students |
| Deterministic math validation | `src/lib/exercise-generation/quality/math-verification.ts`, `reference-checks.ts` | Checking generated content for leaked floats, caret notation, wrong answers — extend `textLeaksCheck`'s patterns here, don't write a new scanner |
| Free (non-API) Claude Code review path | `src/lib/exercise-generation/quality/claude-code-review.ts` | Educational/content QA without spending API credits |
| Step validation (linear equations, expressions) | `src/lib/validation/linear-equations.ts`, `expression-simplify.ts` (compute-engine based) | Any "did the student's working step make sense" check |
| Misconception detection + persistence | `src/lib/exercise-generation/misconception.ts` (hooks), `misconception-patterns.ts` (recurrence, grouped by `lessonId`+`familyId`), `misconception-illustration-keys.ts`, schema `src/lib/db/schema/misconception-log.ts` | New misconception hooks for a family; "Mine fejl" (`/mine-fejl`) already surfaces recurring ones |
| Shared math-text rendering (superscripts etc.) | `src/lib/math-text/parse-math-text.ts` + `src/components/lessons/MathText.tsx` | Any new student-facing string containing `base^exponent` notation — wrap it in `<MathText>`, don't hand-roll another parser |
| Mastery / readiness evidence | `src/lib/evidence/readiness.ts`, `labels.ts`, `recompute.ts` | Reading or computing a student's mastery state — follow its "fetch flat rows, reduce in app code" convention, this codebase doesn't use SQL `GROUP BY` for this |
| Adaptive difficulty | `src/lib/adaptive/difficulty.ts` | Extending difficulty tiers to more families (currently only `basic-arithmetic.four-operations.v1`) |
| Shared graphing (JSXGraph) | `src/components/math-board/MathBoard.tsx` + `graph-helpers.ts`/`graph-math.ts` | Any new interactive graph/geometry widget — `TriangleBoard.tsx`, `GraphEquationExplorer.tsx` already build on this |
| Step-by-step teaching animation | `src/lib/hooks/useStepPlayback.ts` | Any new teaching activity needing play/pause/step controls — already used by 2 activities |
| Exercise Studio (admin) | `src/app/(internal)/admin/exercise-studio/` | Reviewing/approving families, editing seeds |
| Visualization Studio (admin) | `src/app/(internal)/admin/exercise-studio/visualizations/` | Previewing/debugging teaching-activity animations |
| Curriculum pipeline (import/validate/migrate/status) | `tools/curriculum-pipeline/` (`status-report.ts`, `migrate-batch-g*.ts`, `verify-*-families.ts`) | Any further curriculum migration batch — follow the Priority G pattern (one shared config array, not N near-identical scripts) |

For anything not listed here, grep the ledger's section headers (`grep -n "^#" docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md`) before building new — almost everything has already been built once.

## Known open defects (the real, current list — not aspirational)

1. ~~`ChapterPlayer.tsx`'s `onGraded` inline-closure render-loop~~ — **fixed 2026-12-05**:
   `useCallback` keyed on the step id (stable reference) plus an idempotent `setCompletedStepIds`
   updater (returns the same `Set` instance when the id is already present). Verified via the full
   `npm run test:e2e:isolated` suite, 91/91 passing (ChapterPlayer is the path every spec already
   exercises).
2. Five confirmed, load-dependent-only e2e flakes (fail only under full-suite resource
   contention, 0/N standalone reproductions each) — not real regressions: `number-line-
   representative-lesson.spec.ts`, `student-facing-integration.spec.ts`, one test inside
   `generated-remediation.spec.ts` (`interest-formula.capital-growth.v1`), and (new this session,
   found in the "CONTINUED IMPLEMENTATION" full-suite run) `adaptive-review-queue.spec.ts`
   (`signUpTestUser` navigation timeout) and `algebra-binomial-batch-g4.spec.ts` (a text-visibility
   timeout) — both confirmed via an immediate isolated re-run of all 4 that run's failures (7/7
   passed, each notably faster than its full-suite timing, e.g. 7.1s vs. 30.4s for the
   `function-graph.construct.v1` coordinate check that also failed that run). Root cause (why the
   full sequential suite specifically produces this under contention) still not investigated — see
   "Exact next tasks" below.
3. The full "Known Limitations Backlog" in the ledger (search that heading) lists 18 items total
   — narrower-than-full-breadth exercise families (e.g. `linear-equation.both-sides.v1` never
   generates "no solution"/"infinite solutions" cases), the render-loop bug above,
   HF-MAT-C-05-12's missing `linear-equation.cas-workflow.v1` family, items 13–16 (four
   chapter-10 families each covering a genuine but structurally-narrower-than-full slice of their
   lesson), and items 10/17/18 (the 5 confirmed load-dependent e2e flakes — see item 2 above).
   None block publication, each is a genuine but partial gap.
4. Fractions are deliberately still rendered as plain `"n/d"` ASCII text everywhere — a bare
   `"1/2"` in Danish prose is genuinely ambiguous with the short-form date "1. februar", so no
   free-text parsing was attempted. A real fix needs a family-level structured-data primitive
   (deriving display and answer from one verified model), not a text scanner — out of scope for
   a rendering-polish pass.

## Exact next tasks, in priority order

**Chapter 10 ("Lineære funktioner") is now FULLY complete — 18/18 context, 18/18 approved family,
18/18 functionally ready.** This was the architecture-correction directives' own proving ground;
it is done, not partial. The "CONTINUED IMPLEMENTATION" directive's own architecture items are
mostly done too — see the ledger's matching entry for the full list (per-lesson reuse-vs-new
reasoning for all 11 new families, the `GeneratedExpressionExercise.tsx` remediation-parity fix,
the `dynamic-widget-kinds.ts` single-source-of-truth refactor, the risk-based verification policy
now written into `CLAUDE.md` itself). Genuinely still open from that same directive and its
predecessor:
- `GeneratedFractionExercise`'s bar is a real visual but not yet directly manipulable (e.g.
  dragging a divider) — a real, smaller future enhancement, not done.
- The shared math renderer (`MathText.tsx`) still only handles caret-exponent notation; no
  structured fractions/roots/subscripts/aligned-equation support yet, no "mathematical whiteboard"
  capability.
- The three previously-logged e2e flakes still haven't been investigated for root cause (still
  just documented as load-dependent, 0/3 standalone reproductions each).
- The coverage report tracks context/approval/pipeline-stage/widget-wiring only — not yet
  extended to rendering quality or browser-verified status (both explicitly require a human/
  browser check per the report's own `notCoveredByThisReport`, not something a script can add).
- The original directive's own Learning Science (§8, below) and launch-verification (§9) items —
  not started.

**Main path going forward (same proven pattern, now exercised on 18 lessons across both chapters
09 and 10): lesson context → approved family (reuse or build) → seed a real worked example +
reasoning check with `runFreshLessonSeedBatch`/`LessonFix` (migration-engine.ts, check each
lesson's own current blocks directly before picking which — don't assume "video-only") → wire the
widget in `dynamic-widget-kinds.ts` (not `dynamic-lesson-widgets.ts` directly — that file now
derives from the kinds module).**

1. **Continue lesson-context authorship into chapter 17 ("Trigonometri", 7/20) or chapters
   11–16/18–24 (zero coverage)** — read each lesson's real `manuskrift`/`laeringsmaal` in
   `tools/data/hf-matematik-c-287.json` directly, don't invent content. Group by shared
   mathematical capability (per the directive's own instruction) — e.g. chapter 11
   (Eksponentielle funktioner) likely reuses much of chapter 10's own linear-function family
   shapes (slope/intercept/intersection/model-from-context analogues), chapter 14/15/16/18
   (geometry) can reuse `TriangleBoard`/`MathBoard` directly.
   `tools/curriculum-pipeline/migrate-batch-g*.ts` (the OLDER convert-existing-filler mode) only
   applies where generic filler genuinely still exists — confirmed none does outside chapters
   01–09 without a direct check first.
2. **Mathematical rendering optimization directive** — remaining surfaces not yet covered:
   Formelsamling, Exercise Studio, Visualization Studio, mock-exam/round/oral-exam/placement
   runners, Udforsk's teaching-mode widgets. Also still open: the family-level fraction primitive,
   structured fractions/roots in `MathText.tsx`, and automated fixture-based coverage reporting.
3. **Learning Science directive** (the one "Mine fejl" is section 8 of) — 10 other sections still
   open: progressive scaffolding, wider activity-pattern library, synchronized multi-
   representation models, `/progress`'s "honest uncertainty" audit, Udforsk recommendations,
   spaced repetition, exam-transfer assessment, outcome measurement.
4. **"AUTONOMOUS OVERNIGHT DEVELOPMENT DIRECTIVE" priorities C, D, E, F, H, I** — platform-wide
   Danish language quality beyond the representative lessons; illustrations/interactions beyond
   what those lessons cover; generalizing dynamic remediation past the proven hooks; the richer
   continuous-adaptive Udforsk (subject-scoped sessions, not random cross-topic); Visualization
   Studio filter/preview improvements; the remaining platform-wide UX/content audit (Dashboard,
   onboarding, Øvelser, Eksamenscenter, Formelsamling, Min udvikling, Noter, nav).

This mirrors the ledger's own `## Exact next development action` section (kept current there;
re-check it before starting in case a later session already updated it).

## How to verify your own work before committing

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
npm run test:e2e:isolated   # only after confirming TEST_DATABASE_URL is set and distinct from DATABASE_URL
```

Run the targeted test for whatever you changed first; run the full set before committing anything
non-trivial. **Standing authorization (CLAUDE.md, 2026-12-05): commit and push verified,
forward-moving work to `main` without asking each time** — this does not cover production DB
migrations (still need the user's explicit in-the-moment instruction) or any destructive Git
operation (force push, history rewrite — always ask first).
