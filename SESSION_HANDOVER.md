# Mathhub — Session Handover

**Read this file first in any new session.** It is the single, current entry point. Everything
else in `docs/mathhub-master-prompt/` is historical detail — reuse it, don't re-derive it, but
don't trust its headline numbers over this file or `MATHHUB_IMPLEMENTATION_LEDGER.md`'s own
latest entries, which are the two living documents updated every session.

Last verified: **2026-12-05**, commit `27a4d09`, working tree clean.

## What this is

Mathhub is a Next.js (App Router) + TypeScript platform teaching the full Danish HF Matematik C
curriculum (287 lessons across 24 `hovedemner`). Postgres (Neon) via Drizzle ORM. The guiding
spec is `/Users/magnus1970/Downloads/MATHHUB_ULTIMATE_MASTER_PROMPT_V3.md` (not checked into the
repo) plus every directive layered on top of it since, each recorded in the ledger as it's acted
on. `CLAUDE.md`'s own "MatematikHub — Project-Specific Context" section (appended below its
generic engineering-philosophy content) has the stack/safety specifics; this file has the status
and the next steps.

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

- **Tests**: 613/613 unit tests (`npm test`), clean `npx tsc --noEmit`, clean `npm run lint`,
  clean `npm run build`, 91/91 passing on the full isolated-branch e2e suite
  (`npm run test:e2e:isolated`) — all as of commit `27a4d09`. No code has changed since.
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
  per the ledger's own "Exact next development action", chapters 01–04 have had this Priority G
  pass applied; chapters 05–06 and HF-MAT-C-07-01 have real published content but **have not yet**
  had the Priority G structural pass (21 known candidate lessons there). Don't assume "published"
  in this table means "Priority G done" — check the ledger's Priority G batch history for that.
  The scattered 1–2-lesson counts in chapters 07–24 are the "representative lesson per domain"
  work (Priority B) — one proof-of-pattern lesson per mathematical domain, not a started-and-
  abandoned sweep of that chapter.
  Regenerate this table with `node --env-file=.env --import tsx tools/curriculum-pipeline/status-report.ts`
  (aggregate counts) — there is no committed per-chapter script; write one from
  `getLessonPipelineStage` (`src/lib/curriculum-pipeline/status.ts`) joined against `chapters` if
  you need the breakdown again.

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
| Exercise family registry + generation | `src/lib/exercise-generation/registry.ts`, `families/` (54 families), `generate-and-persist.ts` | Any new generated exercise type — register a family, don't build a parallel system |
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

1. `ChapterPlayer.tsx`'s `onGraded` inline-closure causes a capped (non-crashing) render-loop
   warning once a generated-exercise step is already complete. Fix: memoize the callback per step
   id (`useCallback` keyed on the step id) in `ChapterPlayer.tsx`. Not yet fixed — found while
   verifying "Mine fejl", unrelated to that feature.
2. Three confirmed, load-dependent-only e2e flakes (fail only under full-suite resource
   contention, 0/3 standalone reproductions each) — not real regressions: `number-line-
   representative-lesson.spec.ts`, `student-facing-integration.spec.ts`, and one test inside
   `generated-remediation.spec.ts` (`interest-formula.capital-growth.v1`).
3. The full "Known Limitations Backlog" in the ledger (search that heading) lists ~9 further
   narrower-than-full-breadth exercise families (e.g. `linear-equation.both-sides.v1` never
   generates "no solution"/"infinite solutions" cases) — none block publication, each is a
   genuine but partial gap.
4. Fractions are deliberately still rendered as plain `"n/d"` ASCII text everywhere — a bare
   `"1/2"` in Danish prose is genuinely ambiguous with the short-form date "1. februar", so no
   free-text parsing was attempted. A real fix needs a family-level structured-data primitive
   (deriving display and answer from one verified model), not a text scanner — out of scope for
   a rendering-polish pass.

## Exact next tasks, in priority order

This mirrors the ledger's own `## Exact next development action` section (kept current there;
re-check it before starting in case a later session already updated it):

1. **Priority G curriculum migration** (highest-leverage, proven pattern): 21 further candidates
   already surveyed share the exact safe shape (approved family, no teaching activity yet) across
   chapter 05 (equations, beyond the one representative lesson already migrated), chapter 06
   (formulas), and HF-MAT-C-07-01. These chapters already show as "published" in the table above
   — that's a different axis (see the note there); the Priority G structural pass is what's
   actually still open for them. Use `tools/curriculum-pipeline/migrate-batch-g*.ts` as the
   template.
2. **Mathematical rendering optimization directive** — remaining surfaces not yet covered:
   Formelsamling, Exercise Studio, Visualization Studio, mock-exam/round/oral-exam/placement
   runners, Udforsk's teaching-mode widgets. Also still open: the family-level fraction primitive,
   and automated fixture-based coverage reporting (rather than manual file sweeps).
3. **Learning Science directive** (the one "Mine fejl" is section 8 of) — 10 other sections still
   open: progressive scaffolding, wider activity-pattern library, synchronized multi-
   representation models, `/progress`'s "honest uncertainty" audit, Udforsk recommendations,
   spaced repetition, exam-transfer assessment, outcome measurement.
4. **"AUTONOMOUS OVERNIGHT DEVELOPMENT DIRECTIVE" priorities C, D, E, F, H, I** — platform-wide
   Danish language quality beyond the 10 representative lessons; illustrations/interactions
   beyond what those 10 lessons cover; generalizing dynamic remediation past the one proven hook;
   the richer continuous-adaptive Udforsk (subject-scoped sessions, not random cross-topic);
   Visualization Studio filter/preview improvements; the remaining platform-wide UX/content audit
   (Dashboard, onboarding, Øvelser, Eksamenscenter, Formelsamling, Min udvikling, Noter, nav).
5. Fix the `ChapterPlayer.tsx` render-loop bug (item 1 above) — small, isolated, safe to do any
   time.

## How to verify your own work before committing

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
npm run test:e2e:isolated   # only after confirming TEST_DATABASE_URL is set and distinct from DATABASE_URL
```

Run the targeted test for whatever you changed first; run the full set before committing anything
non-trivial. Commit and push only when the user explicitly asks for it.
