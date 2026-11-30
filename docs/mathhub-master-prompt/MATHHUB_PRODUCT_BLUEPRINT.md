# Mathhub — Product Blueprint (Master Prompt, Phase 3)

This blueprint builds directly on `MATHHUB_PROJECT_AUDIT.md` (what exists) and
`MATHHUB_COMPETITOR_RESEARCH.md` (what the field does well, with evidence). Every design
decision below states the learning benefit it serves and, where applicable, which
competitor finding informs it. This is a design document, not an implementation plan —
`MATHHUB_IMPLEMENTATION_ROADMAP.md` (Phase 4) turns this into prioritized, sequenced work.

## 1. Product architecture

**Decision: extend, don't replace.** Next.js App Router + Server Actions + Drizzle/Neon
Postgres + NextAuth stays the foundation — nothing in the audit found a reason to change
any of these. The real architectural gap isn't the stack, it's that three subsystems exist
only as schema (skill graph, skill evidence, analytics) with no logic reading or writing
them yet. Phase 5 (build the foundation) should close that gap before expanding content.

**Learning benefit**: every hour spent on infrastructure churn (migrating frameworks,
rewriting the design system wholesale) is an hour not spent on the two things that actually
move the needle per the competitor research — step validation and content coverage. The
architecture is not the bottleneck; built-on-top-of-it adaptive logic is.

## 2. Curriculum architecture

Already matches the master prompt's own four-level model (Part 5) almost exactly:
`tracks` (subject-level, programme+level) → `chapters` → `lessons` → `lessonContentBlocks`
(the "interactive learning experience" level). No new top-level entities needed.

**One real addition**: a lesson's relationship to its original manuscript is currently
one-directional and informal (the manuscript lives only in `tools/data/hf-matematik-c-287.json`,
never in the DB, by deliberate design per this session's own earlier work — it's
author-reference material, not a column on `lessons`). Keep this as-is — re-confirmed
correct by Brilliant's evidence (Group B) that a passive-text/video artifact is not what
should reach the student; the manuscript's job is to inform authoring, which it already
does.

**Video linkage (Part 5.1)**: `lessonContentBlocks` already has a `video` block type with
`videoUrl: string | null` — the honest "coming soon" placeholder is correct until real
video exists (per the "No Fake Functionality" principle already governing this repo). No
schema change needed; just real video URLs when they exist.

## 3. Learning experience (Part 5, Part 6)

**Decision: the step-path engine is correct; the content mix per lesson needs to shift.**
Today, 286 of 287 lessons have only a video placeholder — zero interaction. The one lesson
that has real content (01-01) already demonstrates 6 of the ~20 exercise types the master
prompt's Part 11 asks for, using interaction types chosen for the specific mathematical
skill (not defaulting to multiple choice) — this is the template to repeat, not reinvent.

**Learning benefit, with evidence**: Brilliant's entire product (Group B) is proof that
"interaction is the explanation" works as a complete model, not just a supplement to video.
CK-12's tight lesson→practice coupling (Group D) validates keeping practice inside the same
lesson flow rather than a separate practice mode. Mathhub already does both.

**Concrete next step**: Phase 6 of the master prompt asks for representative lessons across
domains (number systems ✓ done, fractions, algebra, equations, percentages, functions,
exponential functions, geometry, trigonometry, statistics, probability — not done). Before
authoring all 287, author 2–3 more across genuinely different interaction needs (e.g. a
geometry lesson needing GeoGebra-based construction, an equations lesson needing real
step-by-step input once §5 below exists) to confirm the architecture generalizes, exactly
as the master prompt's own Phase 6 instructs.

## 4. Exercise system (Part 11)

**Current**: 5 of ~20 named types in production (multiple choice, card-select,
classification, drag-ordering, sentence-completion-as-MC). **Missing**: numeric input,
equation-solving, step-by-step calculation, graph/geometry construction exercises, written
explanation grading.

**Decision**: every new exercise type added should follow the `interactive_exercise`
content-block pattern established this session — one shared block type, a `kind`
discriminant, shared grading/completion plumbing (`submitInteractiveExercise`), per-kind
client-safe content stripping. This already satisfies the master prompt's own Part 6
instruction ("create reusable activity types... do not create 287 unrelated custom
implementations").

**Learning benefit**: each new exercise *kind* should be justified by which mathematical
skill needs it, not added for breadth's own sake — Part 11.1's own instruction ("multiple
choice should support learning, not dominate the platform") and Part 4.2's 40–60% guidance
both argue against exercise-type breadth as a goal in itself.

**Difficulty progression (Part 11.3)**: evulpo's explicit three-level difficulty tiers
(Group E) and the master prompt's own six-level ladder are two valid designs with different
tradeoffs (visible/student-chosen vs. invisible/adaptive). Recommend starting with
evulpo's simpler, transparent model (visible levels) for HF C specifically, since the
audience (upper-secondary, including adult learners) benefits from understanding *why* a
question is harder, not just experiencing an opaque adaptive engine — revisit if usage data
later argues for invisible adaptivity.

## 5. Mathematical writing engine (Part 7) — highest-leverage gap

**Current (corrected, Phase 5, 2026-11-28 — see the audit's own correction note)**: not
missing. `src/lib/validation/linear-equations.ts` + `expression-simplify.ts` already do
exactly this — `mathlive` input, `compute-engine`-backed, classifying each submitted line as
correct / valid-but-incomplete / arithmetic-slip / structurally-invalid / uncertain — wired
into the Practice system's `equation_transform`/`expression_simplify`/`tangent_line`
activity types (`practice/grading.ts`, mock-exam, written-practice, placement). What's
actually missing is narrower: **this never reaches the Lessons/Chapters step-path** — the
287-lesson HF C curriculum has no `interactive_exercise` kind that calls it.

**Decision**: reuse, don't rebuild. Start with a single, well-bounded case — multi-step
linear-equation solving (directly maps to the HF C subject "Lineære ligninger", and is one
of the more tractable cases for mechanical equivalence-checking per the research, and
already has a working validator). A new content-block kind,
`interactive_exercise.kind: "equation_steps"`, where:
- the student enters each transformation as a line (via `mathlive`'s math-field input,
  already a dependency, already used by the Practice system — same component, same import);
- each line is checked server-side by calling the **existing**
  `validateLinearEquationStep` (same function the Practice system already trusts in
  production) for (a) mathematical validity of the transformation and (b) equivalence to
  the original equation — not string-matched against one canonical solution path;
- the final answer is checked separately from the method, per Part 7.4's own distinction —
  `validateLinearEquationStep`'s `result: "correct"` vs `"valid_incomplete"` already makes
  exactly this distinction.

**Learning benefit, with evidence**: Kikora (Group B) proves this exact approach — method-
agnostic, line-by-line validation — works in production at scale (250k+ students). Eedi's
own research (Group E) explains precisely why this is hard (correct final answers can hide
invalid reasoning, and that's measurably harder to catch than wrong-answer cases) — which
argues for validating *every line*, not just the final answer, exactly as planned above.

**Why not broader immediately**: the master prompt's own Part 64 ("Do Not Overengineer") and
Part 7.2's "support different valid methods... do not force one exact sequence" both argue
for proving this works end-to-end on one real, narrow case before generalizing to algebra,
trigonometry, etc.

## 6. Feedback and misconception engine (Part 8)

**Current**: per-option tailored explanations exist (this session's `visual_choice` kind);
a hint reveal exists per exercise (single-tier, static, authored text); no misconception
taxonomy; no "new question, same skill" regeneration after a wrong answer (retry currently
re-shows the identical question).

**Decision**: 
1. **Formalize the misconception-tagging convention** already used informally in 01-01's
   exercises (each wrong option = one specific, named misconception) as an explicit
   authoring field going forward — directly following Eedi's practice (Group E), at near-zero
   marginal cost since the exercises are already written this way in spirit.
2. **Build the hint ladder incrementally**, not as a 5-tier system up front: today's
   single-hint model already covers Part 8.2's tiers 1–2 (direction/rule) reasonably well
   for simple exercises; tiers 3–5 (first step / guided example / full solution) matter most
   for the equation-steps exercise type in §5, so build them together.
3. **Defer "new question, same skill" regeneration** until §5's parameterized exercise types
   exist — today's exercises are hand-authored with fixed values (per the master prompt's
   own Part 16.2 distinction between "fixed values" and "parameterized values"); regeneration
   needs parameterization to exist first, not the other way around.

**Learning benefit**: bettermarks' 2,800-pattern scale (Group C) and Eedi's 52,000+ rated
explanations (Group E) both confirm a real misconception system is a large, ongoing content
investment — starting small and growing it per-lesson (as the master prompt's own Part 8.3
instructs) avoids over-building a taxonomy ahead of the content that would populate it.

## 7. Adaptive learning engine (Part 9)

**Current**: schema groundwork only (`skillEvidence`, `prerequisiteEdges`); no mastery-state
machine, no recommender, no spaced-repetition scheduler.

**Decision, in build order**:
1. **Mastery state** (Part 9.3) first — a small, explicit enum per skill
   (not-started/introduced/practising/developing/nearly-mastered/mastered/needs-revision),
   computed from `lessonContentBlockCompletions` joined through to skills, with the Khan
   Academy-style distinction (Group A) between independent success and hint/AI-assisted
   success tracked separately from the start (per the master prompt's own explicit caution,
   reinforced by Eedi's finding that even a *correct* answer isn't strong evidence of
   understanding without some corroborating signal).
2. **Review scheduling** (Part 9.5) second, modeled on Sparx Maths' simple, named-interval
   approach (Group A: resurface topics from ~3 and ~10 weeks prior) rather than a
   research-grade forgetting-curve algorithm — Sparx's own framing is explicitly that this
   simpler model is what they ship in production at scale.
3. **"Best next activity" recommendation** (Part 9.4) third, once mastery state exists to
   recommend from — start with the simple heuristic `/MathHub/web`'s own mock dashboard
   already models (lowest-mastery, in-progress skills first), made real against actual
   mastery data instead of static arrays.
4. **Interleaving** (Part 9.6) last, and only once prerequisite mastery is real — the master
   prompt is explicit that interleaving should only start once a student has the
   prerequisites, which requires #1 to exist first.

**Learning benefit**: sequencing it this way means every step is usable on its own (a
mastery dashboard is valuable even before a recommender exists on top of it), rather than
building toward a single big-bang "adaptive engine" release.

## 8. AI tutor (Part 10)

**Current**: already real and already matches most of Part 10's intent at small scale — two
independent, context-aware, guided (non-answer-revealing) chat instances with daily caps.
**No AI-generated exercises anywhere** (Part 10.4) — correctly absent, since the master
prompt and this repo's own conventions both treat deterministic validation as non-negotiable
for objective correctness (Part 10.3), and no exercise-generation pipeline exists yet to
validate against.

**Decision**: do not build AI-generated exercises until §5's deterministic validation
engine exists to check them against — generating a plausible-looking but unvalidated
exercise would directly violate Part 10.3 ("never mark an answer correct based solely on an
unverified AI judgment"). This is a deliberate ordering dependency, not a deferral for its
own sake.

**Learning benefit**: Photomath/Symbolab/Mathway (Group C) all demonstrate the failure mode
Mathhub is explicitly avoiding — a capable-looking AI/solver that a student can lean on
instead of doing the work themselves. Mathhub's existing guided, non-revealing tutor design
is already the more defensible choice for a curriculum-embedded product; no change needed,
just more surface area (more lessons) for the same already-correct pattern.

## 9. Exam preparation centre (Part 13)

**Current**: routes and schema exist (`mockExamSessions`, `mockExamQuestions`,
`oralExamQuestions`, `oralExamAttempts`); content/correctness against **actual current
official HF Matematik C requirements has not yet been verified** (flagged in the audit as
an open item, not resolved by this blueprint).

**Decision**: do not expand exam-centre content further until that verification happens
(Part 13's own instruction: "verify current official Danish curriculum and examination
requirements before implementing the examination system... do not implement unverified
Danish examination requirements"). This is a hard gate, not a nice-to-have — a wrong
assumption here (e.g. about allowed aids, calculator policy, or question format) would
actively mis-prepare students, which is worse than no exam centre at all.

**Learning benefit of waiting**: Part 22's own success criteria explicitly separates
"students can practise relevant examination tasks" from feature-count — a verified, smaller
exam centre beats an unverified, larger one.

## 10. Student dashboard (Part 14)

**Current**: `/dashboard` exists with some real data (streaks, recent activity); not yet
audited line-by-line against "one clear next action" (flagged in the audit as not yet
scored, not confirmed absent).

**Decision**: once §7's mastery/recommendation engine exists, the dashboard's job is to
surface its single top recommendation prominently (Part 14's own instruction: "prioritise
one clear next action... do not overwhelm the student with information") — this is a
consumer of §7's output, not a separate thing to design in parallel. `/MathHub/web`'s own
dashboard shell (extensively prototyped, entirely mock-data-driven) is a reasonable layout
reference once there's real data to feed it, not before.

## 11. Design system (Part 15)

**Current, and the one unresolved decision from this session**: a working hand-rolled
design system (`src/components/ui/*`, CSS-variable brand tokens) is what's actually used
everywhere. `shadcn` was initialized this session (at the user's request) but is not yet
adopted anywhere — it sits as inert scaffolding. **This needs an explicit decision before
more UI work compounds the ambiguity** — not made by this blueprint, since it's a direction
choice for the user to confirm, not something inferable from evidence.

**If shadcn is adopted**: note `/MathHub/web` already uses the same stack (Base UI, same
preset family) — a shared component convention between the two codebases becomes possible,
though `/MathHub/web`'s own content is STX-scoped and mock-data-driven, so this would be a
component-library decision, not a codebase-merge one.

**Mathematical visualisation design (Part 15.3)**: already consistent — GeoGebra embeds use
one shared wrapper component (`GeoGebraApplet`) with consistent loading/error states;
extend this discipline to any new interactive component kind added under §4.

## 12. Data model (Part 16)

No wholesale redesign — the existing 33-table schema already covers every conceptual
entity the master prompt lists (curriculum, learning activities, student learning, AI,
examination) at least at the groundwork level. The concrete additions implied by §§5–7
above:

- An `equationSteps`-shaped content inside the existing `interactive_exercise` content-block
  union (§5) — no new table, extends the existing discriminated union the same way this
  session's 6 new kinds did.
- A `skillMastery` rollup (§7.1) — likely a new table (`skill_mastery`: userId, skillId,
  state enum, lastEvidenceAt) rather than computing it live on every page load, since it
  needs to be queryable from the dashboard and recommender both.
- A `reviewSchedule` table (§7.2) — userId, skillId/lessonId, dueAt, derived from
  `lessonContentBlockCompletions` timestamps plus the Sparx-style fixed-interval logic.
- A misconception tag becomes a field on exercise *options*, not a new top-level table
  initially (§6.1) — e.g. `KnowledgeCheckOption`/quiz option/interactive-exercise option
  gains an optional `misconceptionTag?: string`, graduating to a proper
  `misconception_taxonomy` table only once enough tags exist to need one (consistent with
  "start small, derive from actual lessons").
- A learning-event table (Part 17) — not yet designed in detail; flagged as needed before
  Part 9.4's recommender or Part 17's analytics can be built on anything real.

Every addition above is additive (new tables / new optional fields), matching this
session's own established migration discipline (`ALTER TYPE ... ADD VALUE`, no destructive
changes found anywhere in the migration history).
