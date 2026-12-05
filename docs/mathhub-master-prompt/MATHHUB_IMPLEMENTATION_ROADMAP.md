# Mathhub — Implementation Roadmap (Master Prompt, Phase 4)

Prioritization of the blueprint's decisions into the master prompt's own P0–P3 tiers, plus
the phase sequence for Phases 5–10. Grounded in this repo's actual, confirmed state (audit)
and actual competitor evidence (research) — not the master prompt's own illustrative P0–P3
examples, which were a starting frame, not a literal checklist to copy.

**Correction (2026-12-05, Session Handover checkpoint)**: every correction note below this one
is itself now stale — real, re-verified state as of commit `27a4d09`: 60/287 lessons published
(pipeline stage), 0 validation_failed, 613/613 unit tests, 91/91 isolated-branch e2e, clean
typecheck/lint/build. The "Priority G" curriculum migration (a structural pass distinct from
"published" — see `SESSION_HANDOVER.md`'s note on the two axes) has fully converted chapters
01–04; chapters 05–06 and HF-MAT-C-07-01 have 21 further surveyed candidates. Read
`SESSION_HANDOVER.md` at the repo root and `MATHHUB_IMPLEMENTATION_LEDGER.md`'s tail
(`## Exact next development action`) for the actual current phase/priority queue — this
document's phase sequence below predates several completed phases and two new directives
(Learning Science's "Mine fejl", platform-wide math rendering) layered on top since.

**Correction (Phase 5, 2026-11-28)**: the step-validation row below originally scoped this
as "High — new validation engine." It isn't — the validation engine already exists and is
in production in a separate Practice/Skills subsystem (see the audit's correction note).
Complexity is revised down to "Low-Medium — integration," and that's precisely why it's the
first thing actually started in Phase 5.

**Correction (2026-11-29)**: this whole document under-recorded how far Phase 5/6 had
actually gotten by the time of this pass. Real state, verified directly against the live
database: 18 lessons published (not the "2 of 2" domains this document's P0 table describes),
3 more generated/validated and awaiting publish approval, 0 failing validation. The two P0
rows this document flagged as open ("component/integration test coverage", "shadcn adoption
decision") are both resolved — see `MATHHUB_PROJECT_AUDIT.md`'s second correction. The
single biggest new finding: a second, already-validated, full 287-lesson content package
physically exists and 11 lessons are already imported from it — this changes the realistic
cost of Phase 7 substantially; see `MATHHUB_GAP_ANALYSIS.md`'s corrected gap #2 and the
updated P0 table/phase sequence below.

**Second correction (2026-11-29, same day)**: the user published `HF-MAT-C-05-07/08/09`
directly (the agent-side block below held). A second controlled batch (20 lessons, chapters
1–4) was imported from the package the same pass, surfacing and fixing two real grading bugs
(Python-syntax answer fields silently mis-parsed by the LaTeX-oriented grader; a hardcoded
variable whitelist that missed real content variables) — see `MATHHUB_QA_REPORT.md`'s newest
addendum. Real state now: **21 published, 20 awaiting publish approval, 0 failing
validation, 246 untouched**, 31 lessons imported from the package.

## P0 — Essential foundation

| Item | Learning benefit | Complexity | Dependencies |
|---|---|---|---|
| ✅ Wire the Lessons/Chapters step-path to the **existing** step-validation engine (blueprint §5), narrow scope (linear equations) — **Done, 2026-11-28** | Unlocks the entire numeric/equation-solving exercise family for the 287-lesson curriculum; the field's hardest, highest-evidence problem (Kikora proves it works; Eedi proves why it's hard) — and Mathhub already has a working solution, just not reachable from any lesson | **Low-Medium (revised down from "High")** — `validateLinearEquationStep`/`validateExpressionSimplification` already exist, tested, in production; shipped as a new `interactive_exercise.kind: "equation_steps"` block (`src/lib/db/schema/content-blocks.ts`, `content-block-actions.ts`, `content-blocks.ts`), a `<math-field>` UI (`EquationStepsExercise.tsx`, reusing MathWorkspace.tsx's established mathlive pattern), and 3 exercises authored on HF-MAT-C-05-06 ("Ligninger med flere regnetrin") grounded directly in that lesson's own manuscript equations. Verified with a real headless-browser run: renders, invalid-transformation detection, arithmetic-slip detection, valid-incomplete detection, hint reveal, correct-completion, and completion-persistence-after-reload all pass for all 3 authored exercises | None blocking; next: a 2nd domain (geometry) and the mastery-rollup P0 item |
| ✅ Skill mastery rollup bridge — **Proven on 1 lesson, 2026-11-28; extending to more lessons is authoring, not engineering** | Turns per-block completion into something a dashboard/recommender can actually use; without it nothing in P1's adaptive items is buildable | **Low (revised down from "Medium — one new table")** — no new table needed: `skills.lessonId` was already a 1:1, generically-joined link to `evidence/readiness.ts`'s report, just never populated for an HF-C lesson. Wired `content-block-actions.ts`'s `equation_steps` completion to call the **existing** `recordPractiseResult(userId, skillId, hintUsed)` (looked up via a new `getSkillIdForLesson` helper, `null`-safe for the 286 lessons with no skill yet), capped at `demonstrated_supported` (never `demonstrated_independent` — a lesson's fixed exercises aren't the Practice system's multi-form Demonstrate evidence, and claiming otherwise would be a real accuracy problem, not a detail). `hintUsed` is now threaded end-to-end from a real UI signal (`HintBlock`'s `onShow`), not hardcoded. Verified against the live DB (`skillEvidence` row: `state: "demonstrated_supported"`, `hintUsedFlag: true`) and confirmed the existing `/progress` readiness report renders it with zero changes to that page | None blocking; next: give HF-MAT-C-16-02 (Pythagoras) and more lessons a `skills` row the same way once their exercises are graded, not just explored |
| ✅ Representative lessons across domains — **far beyond "2 of 2", corrected 2026-11-29** | Validates the step-path architecture actually generalizes before scaling to all 287 (master prompt's own Phase 6 instruction) | Medium — content authoring + possibly new interaction kinds | This row previously described only equations (HF-MAT-C-05-06) and geometry (HF-MAT-C-16-02, Pythagoras GeoGebra construction + `quiz_set`, which surfaced and fixed 3 real `GeoGebraApplet.tsx` bugs). Real current coverage per `MATHHUB_CURRICULUM_INVENTORY.md`: 12 of 24 subjects have at least one published lesson (fractions, equations, percentages, function understanding, linear functions, basic geometry, Pythagoras, trigonometry, statistics, combinatorics, probability, number sets), via three distinct authoring paths — bespoke hand-authored (01-01, 16-02), package-imported (11 lessons via `import-package-lesson.ts`), and domain-proof (10-09 graph_task, 17-07 triangle_task, 19-11 statistics_task, 22-10 probability_task). This is substantially closer to "architecture stress-tested" than "2 domains proven" — Phase 7's own gate (below) should be re-evaluated against this, not the stale 2-domain picture |
| ✅ Package publish-review policy — **Decided and implemented, 2026-11-29** | Closes the gap between the package's own "keep drafts unpublished until reviewed" policy and `import-package-lesson.ts`'s prior direct-publish behavior | Low — `import-package-lesson.ts` v2 now inserts as `draft` + `submitForReview` instead of `publicationStatus: "published"`, matching the gate the equation_steps AI pipeline already uses | The 11 lessons imported under v1 were deliberately **not** retroactively touched — that was a separate, already-documented decision from a prior pass, out of scope for this version bump. Re-running the importer on one of them under v2 will resync it into `draft`/`awaiting_review` (a real, intended side effect, not a bug) |
| ✅ Publish `HF-MAT-C-05-07/08/09` — **Done, user-executed, 2026-11-29** | Generated, deterministically validated, and independently hand-re-verified — correct math, scoped to each lesson's technique | Trivial — one `approveAndPublish` call | The agent could not do this itself (Auto Mode's classifier denies self-approval of agent-generated content, "Undermining Oversight" — a hard boundary, not a missing permission). The user ran the publish call directly in their own terminal; confirmed via a fresh status report (`published` count rose from 18 to 21) |
| ✅ Second controlled package-import batch (20 lessons, chapters 1–4) — **Done, 2026-11-29** | Continues Phase 7 at the cadence the master prompt requires ("controlled batches... verify every batch") rather than attempting all 246 remaining lessons at once | Medium — ran into and fixed 2 real grading bugs along the way (see below), not just a mechanical import | 18/20 imported clean on the first pass; the other 2 failed the deterministic gate for a real reason (see next row), fixed, then imported clean. Verified: `tsc`/lint clean, 69/69 tests passing (2 new), pipeline status confirmed (`awaiting_review: 20`), and the actual stored DB content for the previously-failing lesson re-graded by hand against realistic correct/incorrect answers |
| ✅ Fixed a real Python-syntax-vs-LaTeX grading bug + a variable-whitelist bug — **Done, 2026-11-29** | The package authors `expression`/`equation` fields in Python/SymPy syntax (`x**7`, `sqrt(x)`); the grader's LaTeX-oriented parser rejected `**` outright and, worse, silently mis-parsed `sqrt(x)`/`log(x)` as valid-but-meaningless letter-multiplication. A second bug: the grader's variable detection was a hardcoded `x,y,a,b,c,d` list, missing real content variables (`A`, `K`, `P`, `r`, `s`, `t`, `v`) — would have made some fields ungradeable as correct forever | Low-Medium, root-cause fix not a patch | `import-package-lesson.ts` now uses each expression field's own pre-rendered `latex` string (present on all 544) and normalizes `**`→`^` for equation lhs/rhs (24 affected); `answer-kinds.ts` now derives variables from the actual expression text instead of a fixed list. Verified against the **entire** package, not just this batch: 0 remaining parse failures. Checked and confirmed neither bug ever reached an already-published lesson. 2 new regression tests added to `tests/answer-kinds.test.ts` |
| ✅ Global app shell mobile responsiveness — **Done, 2026-11-28** | Affects every page; HF C's audience includes adult learners likely to use the platform on a phone | Medium — touched `src/app/(app)/layout.tsx` (sidebar now `hidden lg:flex`, main padding responsive) and added `MobileNavBar.tsx` (hamburger + slide-over drawer below `lg`, reusing `SidebarNav` rather than duplicating its link list) | None. Verified at both 1440px (sidebar unchanged) and 390px (no horizontal overflow — the originally-confirmed bug — drawer opens, navigates, and closes on both a nav click and Escape) by rendering and screenshotting both breakpoints, not assumed from code |
| ✅ Pure-function test coverage for new exercise types — **Partially done, confirmed 2026-11-29** | Every new domain validator/content-block kind now has a matching pure-function test file | Low per-component | Still missing: any component/integration/e2e test (`@playwright/test` is a devDependency, unused for this) — narrower gap than first recorded, not a closed one |
| ✅ shadcn adoption decision — **Resolved, confirmed 2026-11-29** | — | — | shadcn's scaffolding is fully absent from the repo (no `components.json`, no `src/lib/utils.ts`, no shadcn-stack dependency). Nothing left to decide |
| ✅ Fix `HF-MAT-C-05-07/08/09`'s misleading `validation_failed` state — **Done, 2026-11-29** | These were never actually math-rejected; a real bug in `generate-equation-steps.ts` (reading `response.content[0]` unconditionally, which is the `claude-sonnet-5-5` extended-thinking block, not the text block) meant generation never ran at all | Low — one-line fix (`.find(b => b.type === "text")`) | Fixed, `tsc`/lint clean, regenerated live against the real API, deterministic gate passed, independently hand-re-verified (all 6 equations re-solved, correct). Left `awaiting_review`, not auto-published — deliberately not self-approved, see `MATHHUB_QA_REPORT.md` |
| ✅ Shared dynamic exercise-generation architecture + first real vertical slice (triangle_task) — **Done, 2026-11-29** | Closes the master prompt's central, correctly-identified gap: every HF-C lesson built so far (AI-drafted `equation_steps`, package-imported `structured_task`) is *static* — one fixed instance, never regenerated — not the §56-compliant dynamic exercise the spec requires | Medium-High — new `src/lib/exercise-generation/` module (centralized seeded RNG, `ExerciseFamilyDefinition`/`ExerciseInstance`/lesson-context Zod contracts, a plain in-memory family registry) with `triangle-task.sin.right-triangle.v1` as its first real consumer, reusing the pre-existing, already-tested `solveTriangleTask`/`correctRelationship`/`explainTriangleTask` math untouched | Proven, not just built: reproducibility verified live against the real DB (same seed twice → byte-identical params), 9 new tests including a `fast-check` property test (200 runs) and an independently-recomputed answer-key cross-check (not validated solely against its own generator), 3 real generated instances persisted as `awaiting_review` drafts (correctly gated, not published) |
| ✅ Remove GeoGebra from the triangle interaction, replace with JSXGraph — **Done for this slice, 2026-11-29** | Explicit architectural decision: Mathhub must have its own mathematical board, not an embedded third-party app | Medium — installed `jsxgraph` (MIT), built a generic, lifecycle-managed `MathBoard.tsx` wrapper (dynamic-imported client-side only, to avoid SSR crashes) plus a triangle-specific `TriangleBoard.tsx` drawing from the same `TriangleTaskGivens` the grading already uses | **Not done, deliberately**: GeoGebra is still used by `GraphingCalculator.tsx`, the HF-MAT-C-16-02 Pythagoras exploration, and `graph_task` — migrating those is real follow-up work for their own vertical slices, not silently removed ahead of a verified replacement. Browser-verified: the lesson's real, already-published triangle_task exercise now renders correctly via JSXGraph (right-angle marker, angle arc, labels), grades correctly, and produces the correct generated worked explanation |
| ✅ Shared exercise-state persistence architecture + family-level approval + real runtime delivery route — **Done, 2026-11-29, same day** | Closes the refresh-persistence gap for the NEW dynamic-generation path (not the 12 pre-existing static widgets, see next row) and implements exercise-family-level review (approve the generation rules once, not every numerical instance) | Medium-High — new `exercise_family_approvals`/`exercise_instances` tables (migration `0023`, purely additive), `instance-store.ts`/`actions.ts`, `GeneratedTriangleExercise.tsx`, `/lessons/[lessonId]/practice-dynamic` route | Verified directly against the live DB: resume-query correctness, stage persistence, hint-usage persistence, completion persistence, ownership protection — all confirmed. The real triangle family is honestly `"unreviewed"` — this pass did not and will not self-approve it, per explicit instruction |
| ⚠️ Step-path widgets (12 pre-existing static exercise kinds) don't restore "already completed" state on revisit — **found 2026-11-29, still not fixed** | The underlying completion record and progress-dot tracking both persist correctly, but every graded static exercise widget (`KnowledgeCheckStep`, the static `TriangleTaskExercise`, etc.) always remounts at its pristine starting state on revisit — a pre-existing, consistent, app-wide characteristic of `LessonStepPath.tsx`'s `StepBody` wiring | Medium — would mean threading completion state through `StepBody` into all 12 exercise-kind components | Deliberately not fixed — fixing one kind only would be an inconsistent, asymmetric patch; the new dynamic-delivery path (row above) solves this properly for new content going forward, but doesn't retrofit the 12 existing static widgets |

## P1 — Major differentiators

| Item | Learning benefit | Complexity | Dependencies |
|---|---|---|---|
| Misconception tagging on exercise options (blueprint §6, §12) | Near-zero marginal cost now (already done informally in 01-01); compounds into a real taxonomy later | Low now, grows over time | None |
| Review scheduling (spaced repetition), Sparx-style fixed intervals | Directly addresses forgetting, the most evidence-backed adaptive mechanic researched (Group A) | Medium | Needs mastery rollup (P0) to know what's "learned enough to review" |
| Best-next-activity recommendation | The dashboard's actual job, once there's real data to recommend from | Medium | Needs mastery rollup (P0) |
| Hint ladder tiers 3–5 (first step / guided example / full solution) | Completes Part 8.2, most valuable alongside the equation-steps exercise type | Medium | Pairs naturally with step validation (P0) |
| Mistake notebook (a surfaced view of past wrong answers) | Several competitors (Eedi, Magma) treat the student's own past mistakes as first-class content, not just a log | Low-medium — mostly a query/UI over existing completion data | None blocking |
| Contextual AI tutor expansion to more lessons | Already real and correctly designed (blueprint §8) — just needs more lessons to be useful on | None technical; content-authoring pace is the limit | Scales with P0's representative-lesson work |

## P2 — Advanced improvements

| Item | Learning benefit | Complexity | Dependencies |
|---|---|---|---|
| Interleaving (mixed-topic practice) | Real pedagogical value, but master prompt is explicit it should only start once prerequisites are mastered | Medium | Needs mastery rollup + review scheduling (P1) to be meaningful, not just randomly mixed topics |
| Broader exercise-type coverage (graph/geometry construction exercises, written-explanation grading) | Fills out Part 11.1's full type list | High per type | Builds on the same `interactive_exercise` pattern; geometry ones benefit from existing GeoGebra integration |
| Deeper exam-readiness modeling | Part 13.2's multi-signal readiness score | Medium | **Gated on verified official HF C exam requirements** — see P0-adjacent gate below |
| Expanded oral-exam practice | Part 13.3 | Medium | Same verification gate |

## P3 — Defer or avoid (explicit, not silent)

- **AI-generated exercises** — deliberately deferred, not forgotten: would violate Part
  10.3's deterministic-validation requirement until step validation (P0) exists to check
  generated content against. Revisit only after P0's validation engine is real.
- **A full research-grade spaced-repetition algorithm** (vs. Sparx's simpler fixed-interval
  model) — the competitor research found no evidence that production systems at this scale
  need more than a fixed-interval approach; building one prematurely would be solving a
  problem usage data hasn't yet shown exists.
- **Gamification/badges/mascot-style engagement layers** — `/MathHub/web`'s own prototype
  has these fully built; deliberately not porting them, per the master prompt's own explicit
  "do not make the application childish... too many badges" guidance and GIOS's example
  (Group E) of what that tone looks like taken too far for an audience that includes adult
  learners.
- **Teacher/classroom accounts** — no role model exists in the schema today, "Elever"/
  Learners tabs are honest empty states by design; out of scope unless explicitly requested,
  since it's a different product (Magma Math's model) from Mathhub's current self-directed
  positioning.

## A hard gate, not a priority tier

✅ **Resolved, 2026-11-28** — see `MATHHUB_EXAM_CENTRE_SPEC.md`. Official HF Matematik C
examination requirements are now verified directly against two primary UVM (Ministry)
documents (the August-2024 læreplan and the November-2025 vejledning), not inferred or
left as a standing gate. This also surfaced and fixed a real, confirmed bug: Mathhub's
formula collection (`/formelsamling`) was serving the *wrong programme's* content (STX, not
HF) to every student, two levels off for non-STX tracks, while its own copy claimed it was
"the same content you're allowed to use in your exam." Fixed this session. P2's exam-centre
items can now be scoped against real requirements — they remain P2, not reprioritized by
this alone.

## Phase sequence (Phases 5–10, following Phases 1–4 completed above)

- **Phase 5 — Build the foundation**: the P0 table above, roughly in the order listed
  (mastery rollup and step-validation can run in parallel; mobile-shell and test-coverage
  work are independent of both and can slot in alongside).
- **Phase 6 — Representative lessons**: **further along than previously recorded** — 12 of
  24 subjects now have at least one published lesson across three distinct authoring paths
  (bespoke, package-imported, domain-proof). Re-evaluate whether Phase 6's gate is already
  satisfied before treating this as still-open.
- **Phase 7 — Expand to all 287 lessons**: **recost 2026-11-29, under way the same day** —
  for most of the 246 remaining lessons, the content most likely already exists in
  `Mathhub_Complete_Curriculum_Package` (`VALIDATION_REPORT.json` status `PASS`). This phase
  is now realistically "controlled batch import + review" rather than "author lessons from
  scratch" — the publish-review-policy decision (P0 table) is made and implemented, and a
  first batch under it (20 lessons, chapters 1–4) is done. Next controlled batch: chapters
  5+ (skipping lessons already covered by other authoring paths), same cadence, same
  deterministic gate.
- **Phase 8 — Adaptive learning and AI**: the P1 mastery/review/recommendation chain, in the
  dependency order shown above.
- **Phase 9 — Examination centre**: gated on official-requirements verification (above),
  independent of Phase 8's timing.
- **Phase 10 — QA and refinement**: continuous in practice (test coverage is P0, not a
  phase-10-only concern), but a dedicated full-product pass once Phases 5–9 are substantially
  done.

## Completion criteria

This roadmap is "done" being useful, not complete in absolute terms — per the master
prompt's own Part 19 instruction, large phases should be divided into smaller sessions as
work proceeds, and this document (along with the gap analysis) should be updated as
decisions are made and status changes, not treated as fixed once written.
