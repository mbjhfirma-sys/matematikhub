# Mathhub — Adaptive Learning Spec (Master Prompt, Part 8/9/12)

What the real mastery/evidence engine actually does today, how the new Lessons→Practice bridge
plugs into it, and what each P1 roadmap item would need to add. Everything below is existing,
shipped code (mostly pre-dating this session — see the audit's §2a correction) plus the one
new bridge this session added; nothing here is proposed-but-unbuilt unless marked as such.

## The data model

`skills` is **1:1 with `lessons`** (`skills.lessonId` is `.unique()`). A lesson "has a skill"
simply by having a row here — there is no separate, coarser "topic" grouping; each
independently-assessable lesson gets its own skill, the same granularity the Practice system's
own pre-existing lessons (A01, A02, A06, D06, F06, Q01–Q03, R02) already use. `skillEvidence`
is per-`(userId, skillId)`, holding `state`, `hintUsedFlag`, `independentCorrectCount`,
`independentFormsSeen` (an array of distinct question-version ids), `lastIndependentAt`,
`retainedCheckAt`. `prerequisiteEdges` links a skill to its prerequisite skill(s) and **is**
read (not dead groundwork): `src/lib/curriculum/prerequisites.ts`'s
`getPublishedPrerequisites(skillId, userId)` returns a user's evidence state for each
prerequisite of a given skill, consumed by the lesson page — confirmed read, not verified
whether it currently gates anything beyond display.

## The state machine (`src/lib/evidence/recompute.ts`)

States: `not_assessed` (implicit default) → `needs_practice` → `demonstrated_supported` →
`demonstrated_independent` → `retained` (then cycles back to `needs_practice` if a due recheck
is missed). Two entry points, deliberately asymmetric:

- **`recordPractiseResult(userId, skillId, hintUsed)`** — Practise mode (help/retries allowed,
  Mistake Clinic applies). Caps at `demonstrated_supported`; never claims independence from
  here, and never downgrades a skill that already has independent/retained evidence.
- **`recordDemonstrateResult(userId, skillId, questionVersionId, isCorrect)`** — Demonstrate
  mode (no help, independent-evidence contract). The *only* path to `demonstrated_independent`:
  requires `INDEPENDENT_CORRECT_THRESHOLD = 3` correct answers across
  `MIN_DISTINCT_FORMS = 2` distinct generated question versions — explicitly commented as "a
  tunable starting rule, not a validated mastery threshold." A correct answer on/after a due
  recheck (`REVIEW_INTERVAL_DAYS = 7`, also explicitly tunable) confirms `retained`; a *failed*
  recheck is the one case a wrong answer moves state backward.

This asymmetry is the single most important thing to preserve when extending the bridge:
**anything that can't guarantee "no help, multiple independently-generated forms" must only
ever call `recordPractiseResult`, never `recordDemonstrateResult`** — claiming independent
mastery from evidence that doesn't meet that bar would be a real accuracy problem (see the
exam-centre spec's own point about never inventing a rubric the real exam doesn't have — same
principle: don't invent an evidence tier the data doesn't support).

## The Lessons→Practice bridge (new this session)

286 of 287 HF-C lessons have no `skills` row at all, so nothing they do reaches this engine.
`content-block-actions.ts`'s `equation_steps` completion case now demonstrates the pattern on
one real lesson (HF-MAT-C-05-06):

1. `getSkillIdForLesson(lessonId)` — a `null`-safe lookup (most lessons genuinely have no
   skill yet; this is not an error case).
2. On a correct completion, `recordPractiseResult(userId, skillId, hintUsed)` — **Practise
   tier only**, because a lesson's hand-authored, fixed exercises aren't the Practice system's
   multi-generated-form Demonstrate evidence. `hintUsed` is threaded from a real UI signal
   (`HintBlock`'s new `onShow` callback), not hardcoded.
3. The seed script that authors a lesson's exercises also upserts its `skills` row
   (`tools/seed-hf-05-06-exercises.ts` — `code` reuses the lesson's own catalogue code,
   `descriptionDa` a short human label).

Verified directly against the database (`skillEvidence` row: `state: "demonstrated_supported"`,
`hintUsedFlag: true` after completing with a hint open) and confirmed the existing
`/progress` readiness report (`evidence/readiness.ts`) renders it with **zero changes to that
page** — it already joins `skillEvidence → skills → lessons` generically.

**To extend this to another lesson**: add a `skills` row (same upsert pattern) and call
`recordPractiseResult`/`recordDemonstrateResult` from that lesson's own grading action once it
reaches real success — pure content-authoring + a few lines of wiring, not new engine work,
exactly like `equation_steps` itself turned out to be (see the roadmap's own correction on this).

## Supporting adaptive infrastructure (pre-existing, Practice-system-scoped)

- **`rounds/service.ts`**: difficulty-mixed practice rounds (2 easy + 2 medium + 2 hard where
  available), `getHintForAttemptItem`, `skillHasRoundBank` (whether a skill has enough
  authored question versions to round-bank at all).
- **`practice/difficulty.ts`**: `scoreToBand`/`getDifficultyBand` — per-user
  foundation/core/advanced banding from score history.
- **`practice/failure-patterns.ts`**: `getSuggestedHintTier` — suggests a hint tier from a
  user's own recent pattern, not a fixed ladder.
- **`streaks/recompute.ts`**, **`xp/`**: real recompute/accumulation logic, not display-only.

None of these currently read anything from the Lessons subsystem — they operate purely within
Practice-system skills today. Once more lessons have `skills` rows via the bridge above, these
become available to lesson-sourced evidence too, with no further engine changes.

## What each P1 item would actually need

- **Review scheduling (spaced repetition)**: already exists as `retainedCheckAt` +
  `REVIEW_INTERVAL_DAYS` — what's missing is a *UI* surfacing "this is due for review," not new
  scheduling logic. Low lift once there's enough skill-evidence volume to make it worth
  surfacing.
- **Best-next-activity recommendation**: needs `getReadinessReport` (or a similar query) fed
  into a ranking — "lowest-state skill with a published lesson/round available" is a
  defensible first heuristic, not a new data model.
- **Hint ladder tiers 3–5**: `practice/failure-patterns.ts` already picks a tier (1–2
  presumably); tiers 3–5 (first step / guided example / full solution) are a content-authoring
  addition to the hint data shape, not new engine logic.
- **Mistake notebook**: a read-only view over existing `skillEvidence`/attempt data filtered to
  `needs_practice`/low-confidence skills — no new write path needed.
- **Interleaving (P2)**: explicitly gated, per the master prompt's own instruction, on having
  mastery + review data worth mixing around — don't build before the bridge above covers
  enough lessons to make interleaving meaningful rather than cosmetic.
