# Mathhub — Session Handover

**Read this file first in any new session.** It is the single, current entry point. Everything
else in `docs/mathhub-master-prompt/` is historical detail — reuse it, don't re-derive it, but
don't trust its headline numbers over this file or `MATHHUB_IMPLEMENTATION_LEDGER.md`'s own
latest entries, which are the two living documents updated every session.

## Right now — read this part first

**§13 (2026-12-15) is done and pushed: the 6 practice-round/curated-sequence learning-integrity
bugs the user identified after reviewing §12's handover are all fixed, verified, and on
`origin/main` (6 commits, `eeb43ff`..`81bf654`).** Full detail, each bug, and the final
self-review (no subagent tool available this session) are in the ledger's own "§13" entry — read
that before touching `PracticeSession.tsx`, `LessonStepPath.tsx`, `ChapterPlayer.tsx`,
`instance-store.ts`'s `resolveRoundFamilyId`, or `curated-sequences.ts` again. **Per the user's own
explicit instruction, work continues directly from here into phase 2 — automatic exercise
variation, configuration-driven authoring, contextual SVGs, and completing chapter 02, then
chapter 07 — which supersedes "chapter 13 next" below for as long as this phase is in progress.**
Production migrations 0031/0032 and the 5 still-unreviewed fraction families remain exactly as
unauthorized/unapproved as §12 left them — nothing in §13 changed that.

**A "MATHHUB — UNIFIED LEARNING EXPERIENCE, SEQUENTIAL EXERCISES AND CURRICULUM ROLLOUT" directive
(2026-12-14) is in progress — batch 1 (the §2-table bug fixes) and batch 2 (Stage 3's engine, as a
vertical slice) both done and verified.** Batch 1: the practice-round/completion machinery had a
real defect (one correct answer completed a whole guided-practice activity; early exits still
earned credit; generated practice was excluded from chapter completion) — fixed, bumped the
practice-round target from 5 to 8, fixed a `/practice-dynamic` mislabeling bug, fixed a real
pedagogical bug in `fraction-meaning.visualize.v1`'s explanation/hint text. **Full isolated e2e
suite: 115/115.** Found, read-only-verified, flagged (not acted on): production has never had
migrations 0031/0032 applied, so `practice_rounds` doesn't exist there yet (124 real users, 593
real approvals, 0 real `exercise_instances` rows) — §12's eventual rollout will need a
user-authorized migration for this. User decision (asked, not assumed): Stage 3 extends the
practice-round engine, not a second engine. Batch 2 built that extension as a vertical slice on
HF-MAT-C-02-01 and has now grown it to all 8 of §10's example objectives — **§10 is complete.**
A new, additive `curated-sequences.ts` config (8 slots) drives one round through 5 fraction-
meaning families (`identify-part`, `visualize` ×2, `build-model`, `complement`, `whole-from-part`,
`applied-problem`) across 4 distinct widget shapes (typed field, two-field, clickable-parts model,
back to typed field), proven end-to-end in a real browser. One real regression was caught and
fixed before it reached production (widget selection wasn't approval-aware the same way instance
generation already was — both now call one shared resolver, `resolveRoundFamilyId`). All 5 new
families' Claude-Code reviews are written and dry-run-confirmed, but **their real production
approval has deliberately not been run** — they stay inert (unreviewed) in production until
explicitly asked for, same discipline as chapter 17's publication. **Full milestone verification
just run once, clean: `tsc`, lint, `npm test` 1284/1284, `npm run build`, and the full isolated
e2e suite 116/116** — zero regression to any of the other 286 lessons.

**§11 (verify the mechanism against contrasting topics) is also now done**, per the user's own
explicit scoping: one representative lesson each for exponential functions
(`HF-MAT-C-11-06`), equations/algebra (`HF-MAT-C-05-06`), statistics (`HF-MAT-C-19-18`), and
geometry/trigonometry (`HF-MAT-C-17-07`), each a 3-slot `CURATED_SEQUENCES` entry repeating its one
real eligible approved family — pure config, zero engine/widget code changes. Found and fixed two
real bugs in the new e2e specs themselves (not production code): waiting on "Næste opgave" as a
per-question completion signal breaks on a sequence's LAST question (it goes straight to the
round-complete screen instead); a page reload does not restore the practice stage on its own
(`LessonStepPath`'s active step is unpersisted client state) — both documented in the ledger's §11
entry for §12 to not repeat. Also confirmed (and left alone, out of scope) a pre-existing
eligibility inconsistency: several lesson contexts list a second family in `compatibleFamilyIds`
that the family's own `supportedLessonCodes` doesn't actually cover. **`tsc`/lint/`npm test`
1287/1287/`build` clean; the 4 new specs run together, 4/4 passed; the full e2e suite was
deliberately not re-run** (pure-additive config only, ran clean at the §10 milestone moments
earlier) — per the user's own "avoid repeating the entire suite for individual content changes."

**§12 is explicitly NOT done and NOT abandoned — stopped at the user's own instruction for a
comprehensive handover + strategic review, before any batch work was attempted.** A read-only
survey of PRODUCTION's real approval state (not assumed) found there is no remaining stock of
"free" lessons for config-only curation: of 287 lessons, **0 have 2+ eligible+approved families,
253 have exactly 1 (so a curated-sequence entry would be a no-op vs. the existing fallback), 34
have 0.** Of those 34: 4 reference a family that was never built at all (real new-capability gap —
`linear-equation.balance-principle.v1`, `function-machine.explore.v1` ×2, `interest-timeline.compound-growth.v1`);
30 reference a family that's approved but ruled ineligible for that lesson — a spot-check of 5 of
those 30 (reading each lesson's own `laeringsmaal`, not assuming the topical label was enough)
found 4 real pedagogical mismatches, so this is individual-review work, not a batch script. Also
still true and unresolved: 5 of the fraction pilot's own 6 new families remain unreviewed in real
production (dry-run-confirmed only), and migrations 0031/0032 are still unapplied there — so
**none of §10/§11's work is actually live for real students yet**, independent of whatever §12
becomes. Full breakdown, the complete 30-lesson list, and the capability-vs-configuration-vs-
authoring split: see the ledger's "§12 — stopped at the user's explicit instruction" entry. No
further implementation was started past this point, per explicit instruction — awaiting direction
on priority against the broader product vision.

**Prior context, still accurate — the safe curriculum rollout directive (2026-12-14), now
complete:** §1 fixed a release-safety content-hash regression and resolved a Demonstrate-page e2e
flakiness report; §2 searched for a genuine real use of the configurable linear-relation engine
beyond its pilot, found none, documented honestly rather than forced; §3 found and closed chapter
17's missing worked-example/reasoning-check content (HF-MAT-C-17-01..06), verified end-to-end,
published to production with explicit confirmation. **Platform total: 255/287 functionally ready**
(the directive above's own fixes are not yet reflected in this number — see its own entry for why
that's a deliberately separate metric).

**Prior context, still accurate — the data-driven exercise authoring pilot (2026-12-14):** complete
through its measurable checkpoint, on top of the curriculum-composition directive below
and an independent live runtime-crash fix (`41532ac`, a `drizzle-orm` error-wrapping bug in
`fetchPractisedLessonIds` — see its own commit message).** See the ledger's newest tail entry for
full detail. Summary: one new, reusable, typed configuration engine
(`createLinearRelationFamily`, `families/configurable/linear-relation-template.ts`) generalizes the
linear relation `exponential-function.growth-factor.v1`/`function-values.evaluate.v1` already share
by hand; 5 new, original, isolated-pilot exercises (`pilot-configs.ts`) each cost ~29 lines of pure
configuration, 0 new generation/validation/grading logic, proven to the same contract-test bar
hand-written families meet. A real integrity gap in `content-hash.ts` (every configurable family
sharing identical wrapper source for its misconception hook) was found and fixed
(`contentFingerprintExtra`), confirmed end-to-end against the isolated test branch's real approval
infrastructure (`unreviewed` → `approved` → `stale`). Two independently-identified small
integrity fixes alongside it: abandoned (never-answered) practice instances no longer silently
count as completed; `finishPracticeRound` now validates lesson identity, not just ownership.
**Stopped at this measurable checkpoint, per the directive's own instruction — no platform-wide
rollout, no new families added to any real lesson's curriculum content.**

**Prior context, still accurate — the curriculum-composition directive (2026-12-14):** completed
through its own measurable pilot checkpoint, on top of `093e910`'s release-safety preflight (six
further corrections to `c01f79f`, including a real regression this directive's own work surfaced
and fixed in `chapter-resume.spec.ts` — see the ledger for the exact mechanism). Summary: five
chapter-11 manuscript lessons (HF-MAT-C-11-01..05) now compose into ONE coherent learning module in
the real chapter player — `src/lib/lessons/learning-modules.ts` (plain declarative config, no new
table/migration) + `mergeAfsnitRowsByModule` in `chapters.ts` (the one reusable, one-time
infrastructure extension) — reusing 100% existing exercise families and manuscript content, 0 new
exercise-generation code. Real-browser-verified: one section, 5 practice steps, a cross-lesson
"Næste" journey proven via a DB-seeded per-lesson note, and DB-verified evidence isolation
(finishing one member lesson's practice round never marks another member's own step complete).
Authoring-acceleration measurement (mandatory per the directive): building the underlying math
capability for these 5 objectives took 664 lines of hand-written TypeScript in a prior session;
composing them into this module took 0 new family lines, just ~51 lines of config plus the one
reusable infrastructure change — stated honestly as a composition-cost measurement, not a
from-scratch-authoring one. Stopped at that directive's own measurable pilot checkpoint too — no
platform-wide rollout, no bulk migration of the remaining curriculum.

**Prior context, still accurate:** A directive ("UNIFIED STUDENT LEARNING EXPERIENCE") pivoted
priority (2026-12-13) from family-count maximization to a polished, reusable learning product. A
follow-up directive ("COMPLETE THE LEARNING EXPERIENCE PILOT", same day) then finished what that
first increment started. See the ledger's relevant tail entries for full detail. Summary: a
statistics-claim-evaluate.v1 wording/rounding fix; graded-completion overwrite protection now
atomic (and `markStepRead` rejects graded block types at the server boundary); a real, persisted
`practice_rounds` table backs `PracticeSession` (survives reload, resumes the active question,
reports an evidence-based results breakdown, offers an explicit "practice more" action); chapter
resume now keys off a FINISHED round, not "ever touched" (an earlier, instance-level signal broke
resume worse than the original bug — see that entry's own ruling); independent-Demonstrate
evidence and assisted-vs-independent classification are verified end-to-end with real DB evidence,
for chapter 11 and chapter 19 alike, with no new exercise family or grading engine. **§5 onward
(full Course→Chapter→Module→Activity composition, broader interface pass, cross-curriculum
rollout) is intentionally still not started.**

Last verified: **2026-12-12**. Chapters 01–24 are all complete (see the per-chapter table below
for exact numbers; the long narrative below this point, through "Earlier, per a prior...", is the
**2026-12-06 and earlier** history — it stops at chapter 13 and was NOT rewritten this session;
trust the ledger's own tail — chapter entries 14 through 24, then the 2026-12-12 independent-audit
correction entry — over it).

**Chapters 23 and 24 are both milestone-complete.** Chapter 23: 16/16 context, 16/16 approved
family, 2/16 functionally ready (14 lessons are content-only by design — exam methodology, not a
gap). Chapter 24: 8/8 on every dimension — the first chapter in the 21-24 batch to reach 100%
functionally ready.

**Since then, an independent audit of commit `384cc1d` was received and acted on (ledger's own
"Independent-audit correction pass (2026-12-12)" entry has the full detail) — read that before
touching exercise-family approval, `coverage-report.ts`, or the runtime resolvers:**
- Fixed a real architecture bug: `coverage-report.ts` was computing "approved family" without
  checking a family's own `supportedLessonCodes` — the one thing the real runtime resolvers always
  checked. New shared mechanism: `src/lib/exercise-generation/family-eligibility.ts`'s
  `isFamilyEligibleForLesson`, now used by every call site (`instance-store.ts`, `preview.ts`,
  `generate-and-persist.ts`, `coverage-report.ts`), pinned by `tests/family-eligibility.test.ts`.
- This caught one lesson, **HF-MAT-C-24-06**, whose dynamic widget would genuinely have been
  rejected at runtime for every real student — fixed (verified compatibility first, then added it
  to `statistics-basics.describe-dataset.v1`'s `supportedLessonCodes`, re-reviewed, re-applied).
- Found, independently of the audit's own ask, **3 lessons silently broken** the same way but for a
  different reason: their families' approvals had gone `"stale"` (HF-MAT-C-07-09, 14-10, 18-09).
  Root-caused (a review-authoring mistake, not later code drift — confirmed via `git diff` against
  each original review commit), content re-verified, reviews refreshed, re-approved against
  production. All 3 are functionally ready again.
- Investigated the audit's "decimal-grading/probability-rounding defect" claim thoroughly (7,531
  self-grading samples across all 197 families) — found NO currently-existing instance of it, but
  closed the real gap that search surfaced anyway: `math-verification.ts` never checked a family's
  own correct answer actually grades as correct, only that a wrong one is rejected. Fixed
  permanently, with a regression test.
- Remaining functional-curriculum gaps (43 of 287, down from 46) are now classified by root cause
  in the ledger: 32 content-only by design (no action needed), 4 missing only a worked-example/
  reasoning-check content pair (HF-MAT-C-01-01, 05-07, 05-08, 05-09 — fast, no new family/widget
  needed, same `processFreshLesson` pattern as HF-MAT-C-22-10), 7 missing a family that was never
  built (HF-MAT-C-05-12's CAS-workflow family, plus HF-MAT-C-17-01 through 17-06's trigonometry/
  unit-circle foundations — slower, real family-construction work).
- Platform total after this pass: **244/287 functionally ready**, **241/287 approved family**,
  **287/287 lesson-context**.

**Then, a second independent review (also 2026-12-12) reported two more specific, reproducible
defects against commit `2096379` — both confirmed true, both fixed** (ledger's own "Decimal-
grading and probability-explanation defect fixes" entry has full detail):
- `gradeAnswerField`'s non-strict decimal grading used plain `parseFloat`, which silently truncated
  a malformed submission like `"20abc"` or `"20/7"` to its valid numeric prefix and graded it
  correct. Fixed by routing it through the same full-string Danish-decimal validator
  `strictPrecision` mode already used.
- `probability.repeated-trials.v1`'s explanation text rounded an intermediate value before the
  final multiplication, so its own displayed answer could fail its own grading (confirmed:
  `0,313` displayed vs. `0,3125` expected). Fixed to round only once, at the end, matching
  `buildAnswerKey`. Also added the missing probability-of-red to the lykkehjul setup's prompt.
- **Side effect, not a new ask**: `computeFamilyContentHash` hashes `gradeAnswerField`'s source
  text into *every* family's hash unconditionally, so the decimal-grading fix alone would have
  silently stale'd (and stopped serving) all 197 then-approved families' widgets. Handled as a
  mechanical, non-AI, fully-verified mass re-approval (dry-run on the isolated branch first, then
  production) — see `docs/mathhub-master-prompt/mass-reapprovals/2026-12-12-decimal-grading-fix.json`
  for the exact inserted-row ids if a rollback is ever needed (the forward operation only ever
  `INSERT`s, so every prior approval row is untouched regardless). Also found and fixed 3
  pre-existing, unrelated `reviewedLessonCodes` coverage gaps that this dry-run surfaced (not
  caused by it) — see the ledger entry.
- Coverage numbers are unchanged by this pass (it was correctness/production-safety work, not
  curriculum coverage): still 244/287 functionally ready, 241/287 approved family, 287/287
  lesson-context.

**Then, 3 of the 4-lesson content fill were completed** (`tools/curriculum-pipeline/seed-ch01-
ch05-content-pairs.ts`): HF-MAT-C-05-07, 05-08, 05-09 each got a manuscript-derived worked_example
+ "Forstå hvorfor" pair and are now functionally ready — **247/287 functionally ready**.
**HF-MAT-C-01-01 was correctly held back by its own safety gate**: it already has 20 real student
completions on its existing blocks, and `checkFreshLesson` refuses any additive insert once a
lesson has real completions, by design. It needs a deliberate human/product decision (not a
mechanical fix) before any content is added — see the ledger's own entry for the exact options.

**Then, HF-MAT-C-01-01's insert was attempted, a real side effect was caught, and it was rolled
back (2026-12-12)**: a third-party reviewer flagged that `getChapterProgress`
([chapters.ts:187](src/lib/lessons/chapters.ts#L187)) computes `completionPercent` across every
published block in the *whole chapter*, not per-lesson — so adding 2 new blocks to HF-MAT-C-01-01
would lower every chapter-1 student's displayed progress even though no completion record changes.
The insert had already been applied to production by the time this was flagged (a sequencing
accident, not a decision overridden); it was fully rolled back and verified byte-identical to its
pre-insert state (7 blocks, 20 completions, same distribution). **Still deferred** — fixing the
denominator generically is a real progress-system design decision, not a mechanical fix. The
authored content is preserved, ready to apply, in `tools/curriculum-pipeline/seed-01-01-manual.ts`.
Also fixed the same session: `probability.repeated-trials.v1`'s explanation stated a literally
false equation ("10 · 0,0313 = 0,3125") even though its final total already graded correct — fixed
with a new `roundTo8` helper (justified: both setups' probabilities always terminate within 8
decimal places) and a stricter literal-arithmetic regression test. No DB re-approval was needed
(content hash didn't move — a known probe-based-hashing blind spot, confirmed, not assumed).
Coverage unchanged by this sub-episode: **247/287 functionally ready** (same as before it).

**Then, the 7-family trigonometry/unit-circle/CAS-workflow gap was completed at the family level
(2026-12-13)**: HF-MAT-C-05-12's CAS-workflow family and HF-MAT-C-17-01 through 17-06's
trigonometry/unit-circle families are all built, unit-tested, Claude-Code-reviewed and
**approved in production** — **248/287 approved family** (was 241). One shared visual
(`UnitCircleDiagram.tsx` + `src/lib/math/unit-circle.ts`) serves all 4 unit-circle lessons via the
existing `getGeneratedExerciseVisualAid` dispatch; only one genuinely new family needed its own
widget (`unit-circle.point-coordinates.v1`'s order-sensitive `(x,y)` pair — `GeneratedCoordinate
PairExercise.tsx`), plus one more for the CAS-workflow family's own 1-or-2-input shape
(`GeneratedCasWorkflowExercise.tsx`). Two real bugs caught and fixed during math-verification/
review: a `referenceCheck` tolerance sitting exactly on a floating-point rounding boundary, and a
notation bug (raw ASCII minus instead of `formatNumberDa`, an unparenthesized negative multiplication
factor) in the CAS-workflow family's explanation text.
**Deliberately NOT done**: inserting the worked-example/reasoning-check content pair into any of
these 7 lessons — confirmed (not assumed) that both containing chapters ("Lineære ligninger": 12
real completions; "Trigonometri": 9) already have genuine student engagement elsewhere, so the same
`completionPercent` chapter-wide-denominator issue HF-MAT-C-01-01 was deferred for would fire again
here. **247/287 functionally ready — unchanged**, correctly, since no lesson's actual content
moved; the ledger's own matching entry has the full detail and the exact query used to confirm this.

**Verification increment (2026-12-13)**: confirmed directly against a fresh
`curriculum-coverage-report.json` that HF-MAT-C-05-07/08/09 each genuinely read
`isFunctionallyReady` (hasWorkedExample/hasReasoningCheck/hasDynamicWidgetWired all true,
`studentCompletionCount: 0`). Also pinned down **exactly why HF-MAT-C-01-01 can't just be retried**:
beyond the chapter-wide `completionPercent` display concern above, it fails at the mechanism level
— `checkFreshLesson` refuses the moment it finds ANY completion row on ANY of a lesson's EXISTING
blocks (20, in this case), regardless of whether the NEW blocks being added start clean (they
always do). The additive `FreshLessonSeed` pattern was only ever built for, and used on, lessons
with zero prior engagement (HF-MAT-C-22-10, then 05-07/08/09) — it has no notion of "add blocks
alongside existing completions, safely." A real fix needs either a narrower completion-check (only
the new block ids) or the denominator question resolved first — see the ledger's matching entry.
Targeted tests (`chapter17-trigonometry`, `linear-equations-and-formulas`, `chapter22-probability`,
`pedagogical-purpose`) + `tsc` re-confirmed clean; no code changed, so the full suite wasn't
re-required. Coverage unchanged: 248/287 approved family, 247/287 functionally ready, 287/287 context.

**Shared statistical visualization capability, Phase 1 (2026-12-13)**: closed the long-documented
histogram/sumkurve/box-plot rendering-widget gap for the 4 already-shipped families that had it
(`statistics-boxplot.read-and-interpret.v1`, `.compare-two.v1`, `grouped-stats.histogram-read.v1`,
`.sumkurve-interpolate.v1`) — they now render a real chart via a new shared `StatisticalChartBoard`
component (built on the existing `MathBoard`/JSXGraph infrastructure, same precedent as
`UnitCircleDiagram.tsx`) instead of describing it as text, with zero change to any family's
`familyId`, params, or grading. New shared module `src/lib/math/statistical-chart-data.ts`. Before
committing to this, an inspection pass (per a new "Curriculum Development Acceleration" directive)
confirmed the architecture is already substantially capability-first (`supportedLessonCodes`,
`capability-index.ts`, `family-eligibility.ts` all already exist) and that an apparent 35-lesson
"missed reuse" candidate was a dead end already correctly resolved by the 2026-12-12 audit (those 35
are deliberately content-only, not a gap) — see the ledger's matching entry for both the inspection
and the build. Coverage unchanged by design (248/287 approved family, 247/287 functionally ready,
287/287 context) — this is a pedagogical-quality improvement to 4 already-ready lessons, not a
coverage-count change. Verified: tsc/lint clean, 1125/1125 unit tests, clean build, full
`test:e2e:isolated` run once (plus a final-review fix pass — see the ledger entry's own tail for
what it found and fixed). **Deferred to a follow-up plan**: construction families for
HF-MAT-C-19-18/20-10 (position/plot the actual chart — `OrderedListField` already covers the answer
shape), and a per-lesson check of whether HF-MAT-C-19-06/19-17/20-01/20-09/20-16 each have a genuine
gradable skill the shared chart could now carry.

**Shared statistical visualization capability, Phase 2 (2026-12-13)**: closed Phase 1's own deferred
list in full — genuine construction widgets for HF-MAT-C-19-18/20-10 (Plan B), a new "bar" chart
kind plus 3 new families closing HF-MAT-C-19-06/20-09/20-16's real gaps, and the other 3 lessons
confirmed to need no new family (Plan C). All 5 new families approved in production via the free
`apply-claude-code-reviews.ts` path. Coverage: 250/287 approved family, 249/287 functionally ready
(was 248/287, 247/287). Full detail in the ledger's matching "Phase 2" entry.

**Next, in order**: (1) a product/human decision on the now-TWO deferred content-pair situations
(HF-MAT-C-01-01, and the 7-family trig/CAS batch) — both blocked on the same `completionPercent`
chapter-wide-denominator question; (2) the directive's own next named priorities (safe additive
publication for the 8 remaining structural curriculum gaps; confirmed audit corrections; unified
student learning experience/chapter-player integration) — none started yet. Math B/A content stays
explicitly out of scope until those manuscripts exist.

Everything below "## What this is" is the **2026-12-06** snapshot (chapters 01–13 only) and has
not been updated for chapters 14–24 — read `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md`'s
own tail (search `## Chapter 1[4-9]`, `## Chapter 2[0-4]`, then the 2026-12-12 audit-correction
entry) for everything since, until a future session rewrites this file's body to match.

---

Last verified: **2026-12-06**. This session (commits `74f5f9a`..`HEAD`, all pushed under the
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
path it previously couldn't see; then, per a follow-up **"CONTINUED CURRICULUM DEVELOPMENT"
directive — chapters 07/08/09 completed (10/10, 10/10, 12/13 functionally ready) via pure content
reuse (zero new families needed — both chapters already had 10/10 approved families from an
earlier session) plus one chapter 01-06 structural gap narrowed**: chapters 07 and 08 needed only
worked-example+reasoning-check content (`seed-chapter07-remaining.ts`,
`seed-chapter08-remaining.ts`); chapter 09 the same for 11 of its 13 lessons
(`seed-chapter09-remaining.ts`), plus a real finding for the other 2 — HF-MAT-C-09-01/09-02's own
`compatibleFamilyIds` name a TEACHING ACTIVITY ("function-machine.explore.v1"), not an exercise
family, so neither can reach "functionally ready" through the family path by design (09-01 was
already complete this way; 09-02 seeded via its own one-off script,
`seed-chapter09-02-manual.ts`); `formula-rearrange.isolate-fraction.v1`/`.isolate-power-root.v1`
(chapter 06) each grew from 2 to 4 templates, narrowing (not eliminating) Known Limitations
Backlog item 7, both re-reviewed and re-approved. See the ledger's own matching entry for detail.
Platform total at that point: 94/287 functionally ready (up from 66/287).

Immediately following, same session, per that same "CONTINUED CURRICULUM DEVELOPMENT" directive's
own Priority 2 — **chapter 11 (Eksponentielle funktioner) is now fully complete: 21/21 context,
21/21 approved family, 21/21 functionally ready.** 13 new families built (reuse investigated first
per the directive's own instruction — chapter 11's own math is genuinely multiplicative/exponential
throughout, not a close enough match to reuse chapter 10's additive linear-function families or
chapter 08's rente-vocabulary-hardwired interest families verbatim, so new families were the
correct call, confirmed before building rather than assumed), covering all 21 lessons' real
manuscript-derived abilities (fremskrivningsfaktor↔vækstrate conversion, monotonicity
classification, function evaluation, value tables, graph construction with negative x, factor/
begyndelsesværdi/full-forskrift from two points, growth over a multi-unit interval, doubling/
halving constants across all three of their own concept/graphical/formula facets, the doubling/
halving-formula derivation proof, and model construction from a text context). **Found and fixed
9 genuine math-verification bugs across 9 of the 13 families during the mandatory
`verifyFamilyMathematics` gate**, none of which were errors in the underlying mathematics or
pedagogy itself — all were bugs in how a `referenceCheck`/display string was built:
- **The compute-engine LaTeX parser rejects `^(...)` outright for ANY exponent group, regardless
  of sign** (confirmed directly against the parser: even `2^(2)` is invalid, not just negative
  cases) — several families built an exponent via `${base}^${exponent}` or substituted a
  parenthesized value into a `^x` template; fixed by using `^{...}` (braces) everywhere a computed
  exponent is fed to `evaluateNumericExpression`/`verifyNumericExpressionValue`.
- **Bare `log(...)` is not recognized as a function by that same parser** — with no backslash, it
  parses as three implicitly-multiplied one-letter variables (l·o·g), which then cancel out of a
  `log(a)/log(b)` ratio entirely, silently validating a wrong-by-a-wide-margin recomputation
  against the real answer (confirmed: `doubling-constant.v1`/`halving-constant.v1`'s own
  `referenceCheck` had been comparing the correct T2/T½ against literal nonsense, undetected,
  because the "independent" check itself never actually computed a logarithm). Fixed with `\log`.
- **`doubling-halving-proof.v1`'s referenceCheck used the GENERIC symbolic-equivalence sampler for
  an identity that only holds for POSITIVE real `a`** — that sampler's own test grid assigns
  negative values to every variable including `a`, and `a^(x+t)` genuinely diverges from
  `a^x·a^t` there via complex branch-cut behavior (confirmed: real, non-floating-point-noise
  differences at a=-1 and a=-2) — a false "not equivalent" for a domain no valid
  fremskrivningsfaktor is ever in anyway. Fixed by checking the same identity at concrete
  POSITIVE-a sample points instead of the domain-unaware generic sampler.
- Two display-text bugs (a raw JS decimal point/unrounded float leaking into Danish prose when an
  uncurated boundary value wasn't a "clean" number; a dangling grammatically-incomplete hint
  sentence for one template's edge case) and one boundaryParams value that violated the family's
  own declared widget constraint (`graph-construct.v1`'s second deliberate boundary case computed
  a target y-coordinate outside the point-placement board's own viewBounds).
All 13 families then reviewed via the free Claude-Code-review path and approved against
production; all 21 lessons' widgets wired in `dynamic-widget-kinds.ts`
(`"numeric"`/`"expression"`/`"point-placement"`, following established precedent exactly — no new
widget kind needed, including for the one `CategoricalField` family, same `"numeric"`-widget
precedent chapter 10's own `classify-monotonicity.v1` already set); real worked-example +
reasoning-check content seeded for all 21 lessons, each drawn directly from that lesson's own
manuscript numbers (`seed-chapter11-lessons.ts`); a dedicated `tests/chapter11-exponential-
functions.test.ts` added (51 new tests) as permanent regression coverage for both the content
itself and the specific bug classes found above, so `npm test` alone now catches a regression
without needing a manual `verifyFamilyMathematics` script re-run. Platform total at that point:
115/287 functionally ready (up from 94/287).

Immediately following, same standing directive, same session — **chapter 12 (Logaritmer) is now
fully complete: 6/6 context, 6/6 approved family, 6/6 functionally ready.** 4 new families
covering all 6 lessons: `logarithm.evaluate.v1` (12-01/02, log(c) for grundtal 10, framed as
direct evaluation and as solving 10^x=c), `.power-rule.v1` (12-03, log(a^x)=x·log(a) for a general
positive grundtal, checked against the DIRECT power-then-log route as a genuine second oracle),
`.solve-exponential-equation.v1` (12-04/05, x=log(c)/log(a) and its b·a^x=c generalization —
mathematically the general form of chapter 11's own doubling/halving-constant formula for the
special cases c=2/c=0,5, but a dedicated family since this lesson's own ask has no doubling/
halving framing at all), and `.model-evaluate-and-solve.v1` (12-06, evaluating AND inverse-solving
the real "vejledende eksamensopgave" decibel-vs-distance model f(x)=98−20·log(x) kept at its own
real constants). Reuse was investigated first (per the directive's own instruction) and genuinely
not viable for any of the 4 — chapter 8's `interest-formula.find-periods.v1` finds only the first
WHOLE year past a threshold, a discretely different shape from this chapter's own exact continuous
x=log(c)/log(a); extending doubling/halving-constant.v1 with a third "general c" template would
have blurred what those two families' own names mean.

The chapter-11 `\log`/`^{...}` LaTeX-syntax lessons (see above) were applied PROACTIVELY from the
first draft of every referenceCheck this time — zero exponent-bracing or bare-`log` bugs this
chapter. Two smaller text-quality bugs (the same raw-JS-decimal-point/unrounded-float leak class
already fixed twice in chapter 11, this time in `power-rule.v1`'s direct-route display and
`solve-exponential-equation.v1`'s with-b ratio display) were still caught by the same
`verifyFamilyMathematics` gate on first run and fixed immediately — the gate is doing its job
consistently, not just once. One proactive design tweak (not a bug): `model-evaluate-and-solve.v1`'s
"solve" mode initially allowed target decibel values low enough to imply a mathematically correct
but pedagogically unrealistic distance (hundreds of meters from a drilling machine); narrowed
before shipping. All 4 families reviewed/approved, all 6 lessons' widgets wired as `"numeric"`
(all 4 families use a plain `DecimalField`), real worked-example + reasoning-check content seeded
from each lesson's own manuscript, and `tests/chapter12-logarithms.test.ts` added (24 new tests —
every one of this chapter's 4 families is a `DecimalField`, so all fit the shared `checkFamily`
harness directly, unlike chapter 11's mix of answer kinds). Platform total: 121/287 functionally
ready (up from 115/287).

**Real production defect found and fixed, independent of any single chapter**: while researching
the shared point-placement widget's own board bounds ahead of building chapter 13's first
point-placement family, direct inspection of `GeneratedPointPlacementExercise.tsx` found a
hardcoded `BOARD_BOUNDS=6` — every drag/nudge move is clamped to ±6. Two already-shipped families
(`exponential-function.graph-construct.v1`, HF-MAT-C-11-08 from this session's own chapter 11; and
`function-graph.construct.v1`, HF-MAT-C-09-07/10-11, pre-existing from well before this session)
both had their own `validateParams` allowing a target coordinate up to 8 — some already-generated
exercise instances asked a real student to place a point the widget could never actually reach.
Notably, an EARLIER review this same session had already "fixed" a related boundaryParams bug in
`exponential-function.graph-construct.v1`, but that fix's own reasoning assumed the board's bound
was 8 — it was built on the same wrong assumption as the original bug, not independently verified
against the widget's actual source. Both fixed (bound is now 6, read from the real widget
constant), re-verified, re-reviewed, and re-approved — see the ledger's own dedicated entry.
Verified standalone before continuing: tsc/lint/build clean, 732/732 unit tests, full
`test:e2e:isolated` — **89/91 passed** (19.4 min), both failures confirmed non-reproducing and
unrelated (a seventh/eighth load-dependent flake, Known Limitations Backlog item 23).

Immediately following, same standing directive, same session — **chapter 13 (Regression og
matematisk modellering) is now fully complete: 13/13 context, 12/13 approved family, 12/13
functionally ready** (HF-MAT-C-13-13 is the one honest exception — a critical-thinking lesson
about model limits, content-only with no dynamic family, the same established pattern as
HF-MAT-C-09-02). 9 new families, 1 reuse-extension (`linear-function.model-from-context.v1`
extended to cover HF-MAT-C-13-01's own cykeludlejning example — the exact same gradable shape as
its existing taxatur story), and a genuinely new shared math module, `src/lib/math/regression.ts`
(ordinary least-squares linear AND exponential — log-linearized — regression; nothing in the
codebase did statistical curve-fitting before this chapter), built and verified against the
curriculum's own manuscript-stated tool results (not a textbook formula taken on faith) before any
family used it: `linearRegression([0,1,2,3],[31,35,41,49])` gives exactly `{a:6,b:30}`
(HF-MAT-C-13-04's own library example) and `exponentialRegression([0,1,2,3,4],[100,121,143,174,
208])` gives `{a:1.200574…,b:100.131…}` (HF-MAT-C-13-05's own cell-count example, matching its
stated "a cirka 1,20057... b cirka 100,13" to the digit). The 9 families: `regression.data-table-
point.v1` (13-02, a NEW point-placement family — table-lookup-then-place, distinct from
`coordinate-system.plot-point.v1`'s own direct-coordinates ask — kept within the board's own REAL
[0,6] bounds just confirmed above, not the previously-wrong 8), `.sum-squared-deviations.v1`
(13-03, the fitting CRITERION itself, not performing the fit), `.linear-fit.v1`/`.exponential-
fit.v1` (13-04/05, the two families actually using the new regression module), `.classify-linear-
or-exponential.v1` (13-06, `CategoricalField`, stress-tested numerically across the full generation
range before shipping — 16 genuinely ambiguous rounding-collision combinations out of 1092 found
and correctly rejected by validateParams, not overlooked), `.deviation.v1` (13-07/08/09, one shared
linear-model-plus-observation scenario, three derived-quantity templates: y_model, Δy, r),
`.assess-fit.v1` (13-10, find the largest-magnitude deviation across 5 points — the closest
gradable sub-skill to the manuscript's own qualitative "systematic pattern" judgment, which has no
natural single-answer form), `.interpolate-or-extrapolate.v1` (13-11, `CategoricalField`, covers
backward as well as forward ekstrapolation), and `.forecast.v1` (13-12, deliberately NOT reused
from `exponential-function.evaluate.v1`/`logarithm.solve-exponential-equation.v1` despite being
mathematically identical, because both of those are hardwired to a money/`formatKr` framing while
this lesson's own manuscript uses unit-free "medlemmer" — the same reasoning
`exponential-function.evaluate.v1`'s own doc comment already used against reusing the chapter-8
interest families). One text-quality bug (the familiar "+-" double-sign notation issue, this time
in `sum-squared-deviations.v1`'s own squared-term display) and one tolerance bug
(`forecast.v1`'s "evaluate" referenceCheck compared an unrounded value against a rounded
`DecimalField` answer with a far-too-tight tolerance) were found and fixed before/during review;
one boundaryParams case (`assess-fit.v1`'s own manuscript-adapted example) was caught reproducing
a genuine tie the family's own validateParams correctly refuses, and was nudged to break it, same
discipline as earlier chapters' own boundaryParams fixes. All 9 families reviewed/approved, all 12
real-family lessons' widgets wired (`"numeric"` for the 7 DecimalField-ish templates and 2
CategoricalField families, `"point-placement"` for 13-02), real worked-example + reasoning-check
content seeded for all 13 lessons (12 via `runFreshLessonSeedBatch`, 1 — HF-MAT-C-13-13 — via a
dedicated manual script bypassing the family-approval gate, same pattern as HF-MAT-C-09-02), and
`tests/regression.test.ts` (8 tests, including property-based exact-recovery tests for both
regression functions) plus `tests/chapter13-regression.test.ts` (34 tests) added. Platform total:
133/287 functionally ready (up from 121/287). Still ahead per the standing directive: the remaining
chapters (14-24, and 17-08 through 17-20), plus the incremental educational-quality work (MathText
fractions/roots, animations, synchronized representations) woven in throughout — not yet started.

Earlier, per a prior **"CONTINUED IMPLEMENTATION" directive — chapter 10 is now fully complete
(18/18 functionally ready)**: completed HF-MAT-C-10-02/03/05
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

- **Tests**: 724/724 unit tests (`npm test`; +51 for the 13 new chapter-11 families, +24 for the 4
  new chapter-12 families — the shared `checkFamily` harness (locally duplicated per this repo's
  own established convention, not a shared import) extended to every new `DecimalField` family in
  both chapters, plus targeted correctness/misconception tests for chapter 11's 5 Categorical/
  Expression/Point-answer families that don't fit that harness's type, including a dedicated test
  pinning the exact `^(...)`-vs-`^{...}` and bare-`log` math-verification bugs found and fixed in
  chapter 11), clean `npx tsc --noEmit`, clean `npm run lint` (2 pre-existing errors remain, both
  in gitignored `.tmp/` scratch scripts from earlier this session, unrelated to any committed
  change), clean `npm run build`. Full isolated-branch e2e suite re-run after each chapter's own
  widget-wiring/content-seeding: chapter 11 — **91/91 passed, zero flakes** (16.1 minutes); chapter
  12 — **90/91 passed** (15.6 minutes), the one failure (`algebra-substitute-batch-g4.spec.ts`,
  HF-MAT-C-04-07 — chapter 4 algebra content, untouched this session) confirmed non-reproducing
  0/1 on an immediate isolated re-run, a sixth load-dependent-only flake (Known Limitations
  Backlog item 22).
- **Database migrations**: `0030_swift_loners.sql` is the latest, applied to **both** production
  and the isolated test branch. Purely additive (one new table, two FK constraints).
- **Curriculum coverage** (real pipeline stage, not the `lessons.status` visibility flag — see
  `src/lib/curriculum-pipeline/status.ts`'s own top comment for why those are different things):

  | Chapter | Published | Chapter | Published |
  |---|---|---|---|
  | 01 Tal og grundlæggende regning | 7/7 ✅ | 13 Regression og matematisk modellering | 0/13 (see note below — 12/13 functionally ready) |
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
  | 12 Logaritmer | 0/6 (see note below — 6/6 functionally ready) | 24 Supplerende stof | 0/8 |

  **Total: 60/287 published, 1 awaiting review, 226 unprocessed, 0 draft, 0 validation_failed.**
  (This "published" legacy pipeline-stage table is unchanged by chapters 11/12/13's completion —
  see the very next paragraph for why: `getLessonPipelineStage` cannot recognize a dynamic-family-
  only lesson, the same documented blind spot chapters 07/08 already hit. Chapters 11, 12 and 13
  are now 21/21, 6/6 and 12/13 **functionally ready** despite still showing 0 here. Re-run
  `tools/curriculum-pipeline/status-report.ts` for current numbers rather than trusting this
  static table over time.)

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
  `tools/curriculum-pipeline/check-lesson-contexts.ts`): **132/287** lessons have an authored
  `ExerciseLessonContext` record. Chapters 01-12 fully covered; chapter 17 at 7/20 (intro +
  unit-circle sub-unit); 17-08 through 17-20 and chapters 13-16/18-24 remain.
  **Regenerate `tools/curriculum-pipeline/coverage-report.ts` for the real, current numbers rather
  than trusting any of these — it now reports `hasDynamicWidgetWired` and a derived
  `isFunctionallyReady` per lesson (worked example + reasoning check + real practice, via either
  the legacy "published" pipeline stage or a live dynamic-family widget) alongside the legacy
  `pipelineStage`, since the two can legitimately disagree** (confirmed: `getLessonPipelineStage`
  never recognizes a dynamic-family-only lesson as "published" — no DB row backs that synthesized
  step). Last run this session: **122/287 approved family, 60/287 published (legacy), 121/287
  functionally ready.** **Chapters 07 through 12 are now fully (or near-fully) complete**:
  07=10/10, 08=10/10, 09=12/13 (HF-MAT-C-09-02 is the one honest exception — a concept lesson with
  a teaching activity, not an exercise family, so it has real content but no independent-practice
  mechanism to count as "functionally ready", by design — see the ledger), 10=18/18, 11=21/21,
  **12=6/6**. Chapters 01-06 are already at 9/13-7/7 (chapter 05's 9/13 and 09's one exception are
  the only two "not 100%" cells among chapters 01-12, both honest structural gaps, not
  oversights — see "Known open defects" below). **Chapters 01-12 are therefore the solid, reusable
  foundation — the next curriculum-expansion target per the standing directive is chapter 13, then
  the remaining chapters (14-24, and 17-08 through 17-20)**, per "Exact next tasks" below.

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
2. Six confirmed, load-dependent-only e2e flakes (fail only under full-suite resource
   contention, 0/N standalone reproductions each) — not real regressions: `number-line-
   representative-lesson.spec.ts`, `student-facing-integration.spec.ts`, one test inside
   `generated-remediation.spec.ts` (`interest-formula.capital-growth.v1`), `adaptive-review-
   queue.spec.ts` (`signUpTestUser` navigation timeout), `algebra-binomial-batch-g4.spec.ts` (a
   text-visibility timeout), and (newest, chapter-12 "CONTINUED CURRICULUM DEVELOPMENT" full-suite
   run) `algebra-substitute-batch-g4.spec.ts` (a worked-example-visibility timeout) — each
   confirmed via an immediate isolated re-run of just that spec (0/1 or 0/N reproductions every
   time, each notably faster than its full-suite timing, e.g. 7.1s vs. 30.4s for an earlier
   `function-graph.construct.v1` coordinate check that also failed its own run). Root cause
   investigated and documented (see Known Limitations Backlog item 18, in the ledger): live
   host-machine evidence during a full-suite run showed genuine swap/memory pressure (12.5 of 13.3
   GB swap in use on an 8 GB RAM machine, load average 4.62) — a sufficient explanation for why a
   long, sequential, single-worker suite occasionally blows a tight fixed timeout under
   contention, with no code defect implicated. Not something a session can fix unilaterally (a
   host-resource constraint, not a code defect) — see "Exact next tasks" below for the real,
   unattempted mitigation options.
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

**Superseded for now, per the user's own explicit §13 instruction: automatic exercise variation,
configuration-driven authoring, contextual SVGs, and completing chapter 02, then chapter 07, come
before item 1 below.** This list's own chapter-13-first ordering resumes once that phase is done;
it is not reversed, just deferred.

**Chapters 01-12 are now the solid, reusable foundation — 01-04/06=7/7 or 6/6, 05=9/13 (2 honest
backlog gaps, see below), 07-08=10/10, 09=12/13 (one honest exception, HF-MAT-C-09-02), 10=18/18,
11=21/21, 12=6/6.** Standing directive ("CONTINUED CURRICULUM DEVELOPMENT") priority order from
here:

1. **Chapter 13, then the remaining chapters (14-24, and 17-08 through 17-20).** Read each
   lesson's real `manuskrift`/`laeringsmaal` in `tools/data/hf-matematik-c-287.json` directly —
   don't invent content. Group by shared mathematical capability and REUSE before building new
   families (per the directive's own explicit instruction) — chapter 13 (Regression og
   matematisk modellering, 13 lessons) likely reuses linear/exponential model-from-context shapes
   from chapters 10/11 plus a genuinely new regression-fitting family. Chapters 14/15/16/18
   (geometry, 39 lessons combined) can reuse `TriangleBoard`/`MathBoard` directly. The
   `\log`/brace-exponent LaTeX-syntax gotchas chapter 11 found the hard way (bare `log(...)`
   silently cancels out of a ratio instead of computing a logarithm; `^(...)` is rejected outright
   by the compute-engine parser regardless of sign, only `^{...}` is accepted) were already applied
   proactively throughout chapter 12 with zero recurrences — carry that same discipline into every
   future family's `referenceCheck`, not just chapters that visibly involve logs/exponents. Same
   proven pattern: lesson context → approved family (reuse or build) → run the family through
   `verifyFamilyMathematics` directly (`.tmp/`-scratch diagnostic script, or
   `dump-review-input.ts`) BEFORE writing a review — chapter 12 still caught 2 real (smaller,
   text-quality-only) bugs this way even after the syntax lessons were applied proactively, so this
   step stays mandatory regardless of how careful the first draft was → get it reviewed/approved →
   seed a real worked example + reasoning check with
   `runFreshLessonSeedBatch`/`LessonFix` (migration-engine.ts — check each lesson's own CURRENT
   blocks directly first, never assume "video-only"; HF-MAT-C-09-02's own compatibleFamilyIds
   pointing at a teaching activity rather than a family, and HF-MAT-C-10-09's pre-existing
   completion on a legacy block, are both real examples this session hit of why) → wire the widget
   in `dynamic-widget-kinds.ts` (not `dynamic-lesson-widgets.ts` directly — that file now derives
   from the kinds module) → add a dedicated `tests/chapterNN-*.test.ts` extending the
   locally-duplicated `checkFamily` harness (this repo's own established convention — see
   `tests/chapter11-exponential-functions.test.ts` for the most recent example), not just the
   math-verification script, so `npm test` alone catches a future regression.
   `tools/curriculum-pipeline/migrate-batch-g*.ts` (the OLDER convert-existing-filler mode) only
   applies where generic filler genuinely still exists — confirmed none does outside chapters
   01–09.
2. **Educational-quality work, woven in throughout curriculum expansion per the standing
   directive's own priority 3** (not a separate later phase): extend `MathText.tsx` for structured
   fractions/roots/subscripts/aligned equations (still only handles caret-exponent notation, no
   "mathematical whiteboard" capability); improve reusable animations/progressive worked examples
   through the existing teaching/visualization architecture; synchronize graphs/formulas/tables/
   explanations; add interactive exploration where it meaningfully helps; keep guided vs.
   independent mastery distinct; prefer specific misconception feedback over generic messages
   (the established `buildMisconceptionFeedbackDa` pattern — reuse it for every new family, don't
   skip it as optional).
3. ~~Investigate the 5 documented e2e flakes' actual root cause~~ — **done this session**: live
   host-machine evidence during a full-suite run (`sysctl vm.swapusage`: 12.5 of 13.3 GB swap in
   use on an 8 GB RAM machine; `top`: 88M physical memory unused, load average 4.62) is a
   sufficient, well-evidenced explanation — a long (14-25 min), sequential (`workers: 1`), single
   `next dev` + Chromium (58 OS processes) session under genuine swap pressure occasionally blows
   a tight fixed timeout at the wrong moment, with no code defect implicated (every flake clears
   0/N on an immediate isolated re-run, consistent with this). See the ledger's Known Limitations
   Backlog item 18 for the full finding and the real (unattempted, judgment-call) mitigation
   options. Not something this session can fix unilaterally (host resource constraint, not code).
4. **Remaining chapter 01-06 Known Limitations Backlog items** (7 of 9 original items; item 7 was
   narrowed this session) — `linear-equation.both-sides.v1` missing no-solution/infinite-solutions
   cases (needs a `CategoricalField`, now a proven pattern from chapter 10's
   `classify-monotonicity.v1`), `.recognize-form.v1`, `.word-problem.v1`, `formula-basics.*` (06-01,
   06-02), `formula-model.from-text.v1`'s missing "use/validity-domain" abilities. Each needs
   either a new answer kind or a second family — a real lift, not a quick fix like item 7 was.
5. **`GeneratedFractionExercise`'s bar not directly manipulable**, the original architecture
   directive's own Learning Science (§8) and launch-verification (§9) items — not started.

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
