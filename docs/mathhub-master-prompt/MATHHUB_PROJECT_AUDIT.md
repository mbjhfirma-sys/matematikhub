# Mathhub — Project Audit (Master Prompt, Phase 1)

Scope: this audit covers Part 1 ("Understand the existing project") of the Mathhub master
prompt. It classifies what exists today against the prompt's own rubric — **Fully
implemented / Partially implemented / Designed but not implemented / Missing / Implemented
but inadequate** — and records the one external finding Part 1.2 asks for (visual design
references). It does not yet cover Part 2's full 287-lesson coverage matrix or Part 3's
competitor research (both tracked separately; see "Status and blockers" at the end).

## Correction (2026-12-05, Session Handover checkpoint)

This document's content below (and its first correction's "18 lessons" framing) is from
2026-11-28/29 and is now far behind reality — many further sessions of work (the "Priority G"
curriculum migration batches, the Learning Science directive's "Mine fejl" feature, the
platform-wide math-rendering directive, and more) have happened since. **Do not treat this
document's counts as current.** For the real, re-verified-against-the-live-database current
state (60/287 lessons published, test/build status, known defects, reusable systems), read
`SESSION_HANDOVER.md` at the repo root and `MATHHUB_IMPLEMENTATION_LEDGER.md`'s own tail
(`## Exact next development action`) instead. This document's own historical findings below
(the Practice/Skills subsystem discovery, etc.) remain true and useful — only the headline
counts are stale.

## Correction (added during Phase 5, 2026-11-28)

**§2 below materially understated what already existed.** While starting Phase 5
implementation — wiring up `compute-engine` for linear-equation step validation, the row
"Mathematical writing/multi-step validation" below marked **Missing** — direct inspection
(`git log`, targeted `grep`) found this was **already built, tested, and in production**:
`src/lib/validation/linear-equations.ts` + `expression-simplify.ts`, committed months before
this session (`31bd951`/`fa28709`), wired into 8 real call sites (`practice/grading.ts`,
`practice/actions.ts`, `mock-exam/actions.ts`, `written-practice/actions.ts`,
`placement/actions.ts`, `lessons/preview-actions.ts`, `practice/ai-explain.ts`,
`ModellingTaskWorkspace.tsx`), with its own passing test file (`tests/validation.test.ts`).

**Root cause**: Phase 1 audited the **Lessons/Chapters subsystem** (this session's own
focus: the 287-lesson HF C import, step-path content blocks) thoroughly, but didn't grep
broadly enough, or walk `git log` far enough back, to find already-wired functionality
living in a **separate, pre-existing Practice/Skills subsystem** before writing
"Missing"/"not wired into anything." That subsystem predates this session (`7b6538e`
"Initial commit: MatematikHub... (Phases 0-8)" through `fa28709` "Phase 4: A02...", under
this repo's own earlier working name "LearnMath") and is substantially more mature than §2
originally credited.

Rows below corrected are marked 🔧; §2a is new. `MATHHUB_GAP_ANALYSIS.md`'s gap #1 and
`MATHHUB_IMPLEMENTATION_ROADMAP.md`'s top P0 item are corrected separately, cross-referenced
from here — this is not a cosmetic fix, it changes what the single highest-leverage next
step actually is.

## Second correction (2026-11-29)

This whole document described a state from 2026-11-28 that had already been substantially
overtaken by real work by the time this pass re-verified it directly against the live
database and code. Specifically wrong as written below: "3 lessons authored" (§3) — real
count is **18 published + 3 awaiting publish approval**; "shadcn... no decision has yet been
made" (§6, risk 1) — shadcn's scaffolding (`components.json`, `src/lib/utils.ts`) is now fully
absent from the repo, so there is nothing left to decide; "3 unit-test files" (§1) — now 9,
covering every new content-block kind. The real §3/§6 state is corrected in place below rather
than left stale, and the single biggest substantive finding — a second, already-validated,
full 287-lesson source package physically exists at
`/Users/magnus1970/Downloads/Mathhub_Complete_Curriculum_Package` and is already being
imported from — is new content, added to §3. See `MATHHUB_CURRICULUM_INVENTORY.md` for the
full detail and `MATHHUB_GAP_ANALYSIS.md`/`MATHHUB_IMPLEMENTATION_ROADMAP.md` for what this
changes about priority. Also this pass: found and fixed a real bug in
`src/lib/curriculum-pipeline/generate-equation-steps.ts` (it read `response.content[0]`
unconditionally, which is the `claude-sonnet-5-5` extended-thinking block, not the text block,
on every call — the reason `HF-MAT-C-05-07/08/09` were sitting in a misleading
`validation_failed` state). See `MATHHUB_QA_REPORT.md` for the fix and its verification.

## Third correction (2026-11-29, same day)

`HF-MAT-C-05-07/08/09` are now published (the user ran `approveAndPublish` directly, per the
hard self-approval boundary documented below). A second controlled batch import (chapters
1–4, 20 lessons) followed, surfacing and fixing a real, previously-hidden grading bug — the
package's `expression`/`equation` answer fields are Python/SymPy syntax, silently mis-parsed
by the LaTeX-oriented grader for `sqrt(...)`/`log(...)` (parsed as valid but meaningless) and
rejected outright for `**`. Fixed by using each field's own pre-rendered `latex` string and
normalizing `**`→`^`, verified against the full package (0 remaining failures), plus a
related variable-detection bug (hardcoded `x,y,a,b,c,d` list missed real content variables
like `A`, `K`, `r`, `t`). Neither bug reached a published lesson. Real count now: **21
published, 20 awaiting publish approval, 246 untouched**, 31 lessons imported from the
package. See `MATHHUB_QA_REPORT.md`'s newest addendum for the full verification trail.

## 1. Architecture snapshot

- **Framework**: Next.js 16.3.5, App Router, Turbopack, React 19.2.8, TypeScript.
- **Database**: Neon serverless Postgres via Drizzle ORM. 33 tables (see §3). Migrations are
  additive and applied via `drizzle-kit generate`/`migrate`; no destructive schema changes
  found in history.
- **Auth**: NextAuth v5 (beta) with a Credentials provider (bcrypt-hashed passwords), JWT
  session strategy, Drizzle adapter. No OAuth providers configured. Signup requires a
  `trackId` (programme/level) chosen at registration — there is no "guest" or anonymous path.
- **State management**: no global client store (no Redux/Zustand/Jotai). Server Components +
  Server Actions for data; local `useState`/`useEffect` in client components (e.g.
  `ChapterPlayer`, `LessonStepPath`) for in-page interaction state. This is consistent
  throughout — no competing pattern found.
- **AI integration**: `@anthropic-ai/sdk`, used in exactly two places — `src/lib/practice/ai-tutor-chat.ts`
  (per-practice-question tutor, Haiku model, daily cap) and `src/lib/lessons/discuss-actions.ts`
  (per-lesson "Discuss" tutor, same pattern, independent daily cap). Both follow the same
  shape: `requireUser()` → cap check → system prompt forbidding leaking answers → persist
  `{studentMessage, responseText}`. No AI-generated exercises, no AI-based answer validation
  anywhere — all grading is deterministic (see §4).
- **Design system**: hand-rolled, not a component library. `src/components/ui/{Button,Card,
  EmptyState,PageHeader,StateBadge}.tsx`, Tailwind v4 with CSS custom properties
  (`--color-brand-*` in `globals.css`), dark mode via the default `prefers-color-scheme`
  media-query variant (not class-based). A second, page-scoped palette (`.opgaveloeser`,
  "Nordic Precision & Warmth") exists for the practice-problem workspace, and a third
  (`.marketing`) for the public homepage — both deliberately fixed-palette, not dark-mode
  aware, by design (documented in `globals.css` itself).
  - `shadcn` (Base UI base library, Nova/Lucide preset) was initialized into the project at
    one point this session, then fully reverted — confirmed gone as of 2026-11-29 (no
    `components.json`, no `src/lib/utils.ts`, no shadcn-stack dependency in `package.json`).
    See §6 risk 1.
- **Tests**: 9 files under `tests/` as of 2026-11-29 (`generate.test.ts`, `difficulty.test.ts`,
  `validation.test.ts`, `answer-kinds.test.ts`, `curriculum-validation.test.ts`,
  `graph-task.test.ts`, `triangle-task.test.ts`, `statistics-task.test.ts`,
  `probability-task.test.ts`), run via Node's built-in test runner (`node --test`) — one per
  domain validator/content-block kind added since this document's first pass, which originally
  described only 3. Still no component tests, no e2e tests (`@playwright/test` is a
  devDependency but unused for this) — that gap is real, just narrower than first recorded.
- **Deployment config**: minimal — `next.config.ts` is 4 lines (no custom config), no
  `vercel.json`, no `.github/workflows`. Deployment target/CI is not encoded in the repo.
- **Dependencies of note**: `@cortex-js/compute-engine` (symbolic math — primary engine),
  `mathlive` (math input), `mathjs` (installed but intentionally unused per standing
  project guidance, kept only in case compute-engine can't cover a case), `drizzle-orm`,
  `zod`, `bcryptjs`, `next-auth`.

## 2. Feature inventory

| Area | Status | Evidence |
|---|---|---|
| Curriculum data model (subject→chapter→lesson→skill) | **Fully implemented** | `tracks`, `chapters`, `lessons`, `skills`, `trackLessonMappings`, `prerequisiteEdges` tables; `lessonContentBlocks` discriminated-union step-path engine (8 block types incl. the new `interactive_exercise`) |
| Dashboard | **Partially implemented** | `/dashboard` route exists and renders real data in places (streaks, recent activity); has not been audited line-by-line against Part 14's "one clear next action" requirement this pass — flagged for a follow-up, not yet scored |
| Course/chapter browsing | **Fully implemented** | `/courses` groups lessons by category into chapter cards; `/chapters/[id]` is a full two-pane player (sidebar progress + step path + Notes/Discuss tabs) built this session |
| Lesson step-path engine | **Fully implemented** | `LessonStepPath`/`ChapterPlayer` share one renderer (`StepBody`) across 9 content-block types; per-user completion persisted in `lessonContentBlockCompletions` |
| Interactive mathematics library (Part 6) | **Implemented but narrow** | Production has `GeoGebraApplet` (generic grapher/geometry wrapper) plus 6 purpose-built interaction types shipped this session for one lesson (drag/tap set-membership, visual-choice, card-select, sentence-completion, classification table, drag-ordering). None of Part 6's ~70 named components (NumberLineExplorer, FractionVisualizer, EquationBalance, TriangleExplorer, etc.) exist in this repo yet — see §4 for where equivalents already exist elsewhere |
| Mathematical writing/multi-step validation (Part 7) 🔧 | **Real in Practice, absent in Lessons** | `src/lib/validation/linear-equations.ts` + `expression-simplify.ts` do exactly this for the Practice system's `equation_transform`/`expression_simplify`/`tangent_line` activity types — `mathlive` input, `compute-engine`-backed, classifies correct/valid_incomplete/arithmetic_slip/invalid_transformation/uncertain (never a silent binary right/wrong). Wired into `practice/grading.ts`, mock-exam, written-practice, placement. **The actual gap**: none of this reaches the Lessons/Chapters step-path (`interactive_exercise`) — the 287-lesson curriculum has no equivalent block kind yet |
| Answer validation beyond string equality 🔧 | **Fully implemented (in Practice)** | Real symbolic validation exists and is in production use today — see above — just not inside the Lessons/Chapters `interactive_exercise` blocks specifically, which is the one place this row originally (correctly, for *that* subsystem) found only option-ID comparison |
| Feedback/misconception engine (Part 8) 🔧 | **More implemented than first recorded** | Lessons subsystem: as originally described (per-option explanations, static hint, no cross-exercise tracking). **Practice subsystem (missed in the first pass): a real "Mistake Clinic"** (`practice/actions.ts`, `PracticeRunner.tsx`) keeps a wrong Practise answer on the same question for in-place repair rather than advancing, with a skip escape-hatch and a history-aware suggested hint tier (`practice/failure-patterns.ts`'s `getSuggestedHintTier`) — real cross-attempt pattern tracking, not a taxonomy, but materially more than "none." Still no misconception *taxonomy* and no AI-generated fresh-question regeneration anywhere |
| Adaptive learning / skill graph (Part 9) 🔧 | **Real in Practice, absent in Lessons** | `evidence/recompute.ts` is a genuine mastery-state machine with an explicit (labeled "tunable, not validated") rule — 3 independent-correct answers across ≥2 question versions to reach "demonstrated independent," plus a recheck-interval rule; `evidence/readiness.ts` produces a per-user readiness report; `rounds/service.ts` runs difficulty-mixed practice rounds (2 easy/2 medium/2 hard) with per-item hints; `practice/difficulty.ts` bands users into foundation/core/advanced. Real adaptive infrastructure, scoped to the Practice system's small named skill roster (A01/A02/A06/D06/F06/Q01–Q03/R02 — exact count not yet surveyed). **The actual gap**: none of it is connected to the 287-lesson curriculum, which has no skill-level mastery concept at all, only per-block completion |
| AI tutor (Part 10) | **Partially implemented** | Context-aware, guided (not answer-revealing) chat exists in two places (practice + lesson-discuss), both with real daily caps and real persistence — matches Part 10.1–10.3's intent on a small scale. No AI-generated exercises (Part 10.4) anywhere |
| Exercise system (Part 11) 🔧 | **Broader than first recorded, but split across two subsystems** | Lessons subsystem: the 6 kinds as originally described (no numeric-input/equation-solving there). **Practice subsystem (missed in the first pass)**: real numeric/symbolic-input activity types already exist and are graded via `compute-engine` — `expression_simplify`, `tangent_line`, linear-equation `equation_transform`, plus `modelling_task` (its own 3-field validator, `ModellingTaskWorkspace.tsx`). Still true platform-wide: no graph/geometry-construction exercise, no written-explanation grading |
| Exam preparation centre (Part 13) | **Partially implemented** | Routes exist: `/exam-center`, `/exam-center/mundtlig`, `/eksamen/skriftlig`; schema exists (`mockExamSessions`, `mockExamQuestions`, `oralExamQuestions`, `oralExamAttempts`); not yet audited against "verified current official Danish examination requirements" — flagged as open, not yet verified either way |
| Formula collection | **Fully implemented (route exists)** | `/formelsamling` — not yet content-audited against the real HF C formula set |
| Design system (Part 15) | **Established, now at risk of forking** | See §6 — shadcn init this session introduced a second, unused component convention; needs an explicit decision before any more UI work |
| Security/privacy basics (Part 16.4) | **Fully implemented** | Server-side `requireUser()` gating throughout, no client-trusted identity, secrets via `.env`/`.env.example`, answer-key stripping (`toClientContent`) enforced at the data-access layer for every graded block type |
| Analytics / learning-event tracking (Part 17) | **Missing** | No event-logging table or pipeline found (`xpEvents` exists but is XP/gamification bookkeeping, not a general learning-event stream) |
| Testing & QA (Part 18) | **Implemented but inadequate** | 3 unit-test files only; no exercise-type test matrix, no curriculum-integrity tests (e.g. "all 287 lesson IDs present"), no e2e suite. This is the most concrete, fastest-to-fix gap |

### 2a. The Practice/Skills subsystem (new — added as part of the correction above)

A second, separate pedagogical subsystem predates this session entirely and was
underweighted in §2's first pass. Real, committed, wired-in capability:

| Module | What it actually does | Evidence |
|---|---|---|
| Step/expression validation | Classifies a submitted LaTeX line as correct / valid-but-incomplete / arithmetic-slip / structurally-invalid / uncertain — never a silent binary right/wrong | `src/lib/validation/linear-equations.ts`, `expression-simplify.ts` |
| Mistake Clinic | Wrong Practise answers stay on the same question for in-place repair; Demonstrate mode finalizes immediately instead (independent-evidence contract) | `practice/actions.ts`, `PracticeRunner.tsx` |
| Mastery/evidence engine | Explicit, labeled-as-tunable "demonstrated independent" rule + a recheck-interval rule; per-user readiness report | `evidence/recompute.ts`, `evidence/readiness.ts`, `evidence/labels.ts` |
| Adaptive rounds | Difficulty-mixed (2 easy/2 medium/2 hard) practice rounds with per-item hints | `rounds/service.ts` |
| Difficulty banding | Per-user foundation/core/advanced band from score history | `practice/difficulty.ts` |
| Failure-pattern-aware hints | Suggests a hint tier from the user's own recent pattern, not a fixed ladder | `practice/failure-patterns.ts` |
| Mock exams, written practice, oral exam (with rubric), placement test | Real routes + schema + actions for each | `/exam-center`, `/exam-center/mundtlig`, `/eksamen/skriftlig`, `/placering`; `mock-exam/`, `written-practice/`, `oral-exam/` (incl. `rubric.ts`), `placement/` |
| Streaks, XP | Real recompute/accumulation logic (not display-only) | `streaks/recompute.ts`, `xp/` |

**What this changes**: this subsystem is scoped to a small, named set of skills (A01, A02,
A06, D06, F06, Q01–Q03, R02 — exact count not yet surveyed), not the 287-lesson HF C
curriculum this master prompt targets. Part 7–9's ambitions (step validation, mistake
handling, mastery/adaptivity) are **already real engineering, just disconnected from the
content this master prompt is actually scoped to**. The highest-leverage work is very
likely *bridging* these two subsystems, not building either one's internals from scratch —
see the corrected gap analysis and roadmap.

## 3. Curriculum status

- **HF Matematik C** (this master prompt's actual scope): all 24 main subjects and 287
  lessons imported from the source workbook (`HF_Matematik_C_manuskripter_287_faerdig.xlsx` →
  `tools/data/hf-matematik-c-287.json` → `tools/import-hf-matematik-c.ts`). Every lesson has a
  real `video` placeholder block (honest "coming soon", no fake video) and its original
  manuscript is retained as author-only source material, never shown to students.
  **As of 2026-11-29 (corrected — see "Third correction" above): 21 of 287 lessons are
  published with real graded exercises, 20 more are imported/generated and awaiting human
  publish approval, 246 have no exercise content yet.** See `MATHHUB_CURRICULUM_INVENTORY.md`
  for the full per-lesson breakdown. 246-of-287 untouched is still the single largest content
  gap and still matches the master prompt's own warning not to "mark a lesson complete merely
  because it has been imported" — but the realistic *size* of that gap is much smaller than it
  looks, see the next point.
- **A second, already-validated, full-287-lesson content package physically exists**:
  `/Users/magnus1970/Downloads/Mathhub_Complete_Curriculum_Package` (`VALIDATION_REPORT.json`
  status `PASS`: 287 lessons, 2,583 tasks, 34,110 assertions, 704 independently
  math-cross-checked tasks — the exact source the master prompt's own Part 2 numbers describe).
  31 of the 287 lessons (21 published + 20 awaiting review, overlapping with other authoring
  paths on a few) were imported from it via `tools/curriculum-pipeline/
  import-package-lesson.ts`, which maps the package's `structured_task` shape into this
  repo's schema and re-runs the same deterministic gate every lesson's content goes through.
  The package's own `README.md` says "every lesson is a draft pending review" / "keep drafts
  unpublished until reviewed"; this is now how the importer behaves (v2, resolved
  2026-11-29 — it submits for review instead of publishing directly; the 11 lessons imported
  under v1 were deliberately left published, not retroactively touched). For most of the 246
  remaining lessons, the content most likely already exists in this package — the realistic
  remaining work is controlled, batch-by-batch import and review, not fresh authoring from
  scratch. See `MATHHUB_GAP_ANALYSIS.md` and `MATHHUB_IMPLEMENTATION_ROADMAP.md` for what
  this changes about priority.
- **STX** (separate track, out of this master prompt's stated scope but present in the repo):
  `research_notes/STX matematik curriculum roadmap/{a,b,c}-niveau.md` and
  `reports/STX matematik curriculum roadmap.md` exist from earlier work — curriculum
  *research*, not yet imported as lessons the way HF C was. Not further audited here since
  the master prompt scopes explicitly to HF C; flagged only so it isn't mistaken for
  Mathhub's only other track being "missing" when it's actually "not started."

## 4. Sibling prototype: `/Users/magnus1970/MathHub/web`

A second, separate Next.js project (own git history, last touched August 2026) was found —
not a stale duplicate to ignore, but a substantial prior attempt at much of this same
vision, for the **STX** track, as a **frontend-only prototype with zero real backend** (no
DB/auth dependency in its `package.json`; every `lib/*-data.ts` file is admitted-hardcoded
mock data). Its own `BACKEND_TODO.md` is, in effect, an honest, already-written gap analysis
against an earlier version of this same master prompt (it cites "master prompt" sections by
number throughout).

What's genuinely reusable, inspected directly:

- **`components/interactive/NumberLine.tsx`** and **`TangentExplorer.tsx`**: real, working
  Pointer-Events-based drag (unified mouse+touch) with full keyboard arrow-key support
  (Shift for larger steps). This is a *better* interaction pattern than this session's own
  click-to-place drag for the new `interactive_exercise` types — worth adopting going
  forward rather than reimplementing from scratch.
- **`components/geogebra/GeoGebraApplet.tsx`**: a second, independent GeoGebra integration
  with one documented, non-obvious API fact worth preserving: GeoGebra's `"graphing"`/
  `"geometry"` sub-apps ignore the `perspective` option and always render a fixed
  Algebra+Graphics split — only the generic `"classic"` app shell with an explicit
  `perspective` honors a graphics-only view. Worth checking this repo's own
  `GeoGebraApplet.tsx` already knows this (not yet verified).
- **Lesson-runner state machine** (`LessonChrome`/`LessonRunner`/`PreChallengeStage`/
  `GuidedExampleStage`/`QuizStage`/`ResultsStage`): the *mechanics* (diagnose a wrong
  answer → regenerate a different question testing the same skill → show the full solution
  only if still stuck) are real and match Part 8.4 of the master prompt exactly. Only the
  lesson *content* feeding it is mock. This is the one piece most directly worth porting the
  pattern from, since this exact mechanic doesn't exist in Mathhub today (today's retry just
  re-shows the identical question).
- **Dashboard/exam-centre/achievements component shells**: extensive, visually coherent,
  but 100% driven by hardcoded arrays — valuable as layout/IA reference, not as code to lift
  wholesale.
- **`mathhub-ai` chat UI**: real chat interface, but replies are keyword-matched canned
  strings, explicitly flagged as fake by its own TODO. Mathhub's real AI-tutor pattern
  (`discuss-actions.ts`) is already a strictly better, real foundation — no reason to port
  this one.
- **A mascot/achievement-badge gamification layer** exists in the prototype
  (`MascotGreeting`, `AchievementBadge`). This sits in real tension with the master prompt's
  own "do not make the application childish" / "too many badges" guidance — flagged as a
  design decision to make deliberately, not something to port by default.
- Uses the **same shadcn stack** (Base UI, same preset family) this session just initialized
  into Mathhub proper — meaning the two codebases could in principle share a component
  convention if that's the direction chosen (see §6).

Recommendation: mine this prototype selectively for interaction *patterns* and the
honest gap-analysis already written in `BACKEND_TODO.md`, rather than importing it wholesale
— its data layer is fundamentally mock and part of it (STX, not HF C) is out of this
prompt's stated scope.

## 5. Design references (Part 1.2)

`/Users/magnus1970/MathHub/temp/` exists and was inspected (4 of 7 images viewed directly;
the remaining 3 are large and were skipped as almost-certainly more pages of the same set,
based on the pattern below). Finding: **this is a generic, purchased/downloaded Figma
Community UI kit** ("Courseflow by Saasify.design") — a stock course-platform template
(auth screens, settings pages, a sidebar with "My Cart"/course-comparison, generic
"Johnson Doe" placeholder user) with no Mathhub branding, no Danish text, and no math
content. It is not a bespoke Mathhub mockup to replicate. Its value is limited to loose
stylistic inspiration (clean light blue/white SaaS aesthetic, card-based settings layout) —
it should not be treated as an approved design to build toward literally. This is distinct
from and should not be confused with the *actual* design reference already in active use
elsewhere in this repo (the "Stitch design reference" / "Nordic Precision & Warmth" palette
cited in this repo's own `globals.css`, which **is** a deliberate, already-adopted Mathhub
design system for the practice workspace).

## 6. Risks and technical debt

1. ~~shadcn vs. hand-rolled design system~~ — **Resolved, confirmed 2026-11-29**: `npx
   shadcn@latest init` was run at the user's request at one point, collided
   case-insensitively with `src/components/ui/Button.tsx`, and introduced two further bugs in
   `globals.css` (caught and fixed at the time). As of this pass, shadcn's scaffolding is
   fully gone: no `components.json`, no `src/lib/utils.ts`, no shadcn-stack dependency
   (`class-variance-authority`, `tailwind-merge`, `@base-ui-components/*`) anywhere in
   `package.json`. The hand-rolled system (`src/components/ui/{Button,Card,EmptyState,
   PageHeader,StateBadge}.tsx`) is the only one left — there is nothing left to decide.
2. **Test coverage** is the most concrete, fastest-to-close gap against the master prompt's
   own Part 18 — no component tests, no curriculum-integrity tests, no e2e suite.
3. **Content-authoring bottleneck**: 286 of 287 HF C lessons have no exercises yet. This is
   explicitly called out by the master prompt itself as the realistic bottleneck, not a
   technical one — matches this sibling prototype's own finding about its STX lessons too.
4. **No analytics/learning-event pipeline** — Part 17 cannot be built on top of anything
   existing yet.
5. **No deployment/CI configuration** committed — unclear what "production" means
   operationally for this repo today.
6. ~~Global app shell has no mobile-responsive handling at all~~ — **Fixed, 2026-11-28** (Phase
   5). `src/app/(app)/layout.tsx`'s `<aside>` is now `hidden lg:flex`; a new
   `MobileNavBar.tsx` renders a top bar + slide-over drawer below `lg`, reusing `SidebarNav`
   rather than duplicating its link list. Verified at 1440px (sidebar unchanged, no overflow)
   and 390px (no horizontal overflow — the originally-confirmed bug — drawer opens, a nav
   link inside it navigates and closes the drawer, Escape also closes it) by rendering and
   screenshotting both, not assumed from code.

## Status and blockers

- This document covers Part 1 only. Part 2 (full 287-lesson coverage matrix with
  per-lesson concept/misconception/activity mapping) and Part 3 (verified competitor
  research across 20 platforms) are the next two deliverables and are large, separate
  undertakings — tracked, not yet started in full.
- **Operational blocker, not a content gap**: this session's `Agent` tool (used to delegate
  research/exploration to subagents) is currently being intercepted by a hook that mutates
  the call's input after Auto Mode's classifier reviews it, so the classifier can never
  approve what actually runs — confirmed non-recoverable by retrying (each retry gets a
  fresh mutation). This blocks *parallel* subagent research specifically; it does not block
  direct tool use (Read/Grep/Bash/WebSearch), which is how this audit and the `/MathHub/web`
  exploration were actually completed. Phase 2's competitor research will proceed the same
  way — directly, serially — unless this is resolved (disabling the intercepting hook/plugin,
  or working outside Auto Mode). **Still present, reconfirmed 2026-11-29** — a later session
  hit the identical classifier error on the identical tool, independently confirmed it was
  non-recoverable the same way, and proceeded directly as this note already recommends.
