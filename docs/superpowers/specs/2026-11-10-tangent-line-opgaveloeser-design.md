# Opgaveløser: interactive tangent-line exercise page

## Intent & why

The user has a Stitch-generated mockup (`DESIGN.md` + `code.html` + `screen.png`, under
`~/Downloads/stitch_matematiktutor_learning_platform/`) for a richer "problem solver"
screen than anything the app currently has: a live, draggable SVG graph that updates a
tangent line in real time, a math answer field with quick-symbol keys and a step-by-step
reveal, an AI tutor chat panel, and streak/XP feedback in the header. The curriculum
already has the exact lesson this was designed for — `D06: Tangentens ligning`
("Determine the tangent's equation") — but today that lesson only has a static
Explore/GeoGebra activity (`activityKey: "G"`); there is no practice question bank for it.

The goal is to build this as a real, data-backed exercise experience for D06 (and any
future lesson reusing the same new activity type), not a static reproduction of the mockup.

**Correction after builder-check**: D06 is *not* currently a published Explore/GeoGebra
lesson — it's an unpublished draft row (`status: draft_requires_educator_review`) from
`tools/seed-curriculum-catalogue.ts` with no `explanationDa`, no `exploreGeogebraConfig`,
and no `track_lesson_mappings` row. `LessonPage`'s draft branch never renders
Practise/Demonstrate links at all for a lesson in this state. So this project also
includes authoring and publishing D06's lesson content — it isn't reachable otherwise.

Scope decisions made with the user up front:

1. **Visual identity**: port `DESIGN.md`'s "Nordic Precision & Warmth" colors/type/spacing
   as-is for this page family, accepting it will look visually distinct from the rest of
   the app for now (the app's existing sidebar/header keep their current styling).
2. **Exercise scope**: a full randomized generator (new `tangent_line` activity type), not
   a single fixed exercise — "Generer ny opgavevariant" must produce a genuinely new
   question, on demand, during Practise too (see "Practise regeneration" below — this is
   new plumbing, scoped to `tangent_line` only).
3. **XP**: build a minimal real XP ledger, hooked into the shared correctness pipeline
   (`finalizeAndAdvance`) so it applies **app-wide from the start** — every lesson type
   begins earning real, persisted XP immediately, even though no UI besides this new page
   displays it yet. No XP concept exists anywhere today — only a real streak
   (`practice_streaks`).
4. **AI tutor**: wire the chat panel to a real, lightweight AI action, gated the same way
   the existing `explainStep` AI feature is (hidden entirely without `ANTHROPIC_API_KEY`).
5. **D06 authoring**: write and publish D06's Danish explanation, worked example, and
   GeoGebra config, and assign it to the right track(s)/prerequisite position, following
   the same conventions as the existing A02/A06 lessons (`tools/seed-a02-lesson.ts`,
   `tools/seed-a06-lesson.ts`).

## Goals

- A new `tangent_line` practice activity type that fits the existing
  generator/validator/session architecture (`src/lib/practice/generate.ts`,
  `src/lib/practice/service.ts`, `src/lib/practice/actions.ts`,
  `src/lib/validation/*`) exactly the way `expression_simplify` does today — same
  `practice_sessions` / `practice_session_questions` plumbing, same
  `getOrStartPracticeSession`, same correctness → streak → evidence pipeline
  (`finalizeAndAdvance`, `recordActivity`, `recordPractiseResult` /
  `recordDemonstrateResult`). No parallel session system.
- A real, randomized generator: picks an integer quadratic `f(x) = ax² + bx + c` and a
  point `x₀`, derives the exact tangent `y = mx + k` by construction (same
  "pick the answer, derive the coefficients" technique `generateLinearEquation` already
  uses), scaled to the student's existing difficulty band
  (`src/lib/practice/difficulty.ts`).
- Grading reuses `validateExpressionSimplification` as-is: the answer input only ever
  collects the right-hand side of `y = …`, so a tangent answer is graded exactly like an
  "A02" simplified-expression answer against a `targetSimplifiedLatex` of `mx + k`. No new
  CAS/equivalence logic needed.
- A new page (new component, not a new top-level route — see "Routing" below) that
  replicates the mockup's layout and interaction closely:
  - Problem card with the real generated `f(x)` and point.
  - A **from-scratch** interactive SVG graph (the mockup's SVG is hand-tuned to one fixed
    function; this one must compute the curve/tangent/axis scaling from whatever
    coefficients the generator actually produced). Dragging/scrubbing `x₀` is exploratory
    only — it does not change the graded question, matching the mockup's own behavior
    (the slider lets a student explore the derivative function, the graded point stays
    fixed).
  - Answer input with the `y =` prefix, quick-symbol keys, submit/skip, reusing the real
    submit/skip/hint server actions `PracticeRunner` already calls.
  - Step-by-step "Sidder du fast?" reveal, generated from the real `a, b, c, x₀` (not
    hardcoded text).
  - AI tutor chat pane, wired to a new server action (see "AI tutor" below).
  - Header chips: real streak (`practice_streaks.currentStreak`), real session progress
    (`correctCount` / `targetCorrectCount`, exactly like `PracticeRunner` shows today),
    and real XP (new ledger, see below).
- Minimal real XP ledger: a new table recording one award per correctly solved question
  **for every activity type**, idempotent against double-submit the same way
  `finalizeAndAdvance` already guards evidence/streak writes, plus a read path that sums
  it for display. Only this new page shows it for now; that's fine — the number itself is
  real everywhere, it's just not surfaced elsewhere yet.
- D06 lesson content: Danish `explanationDa`, `workedExampleDa`, `exploreGeogebraConfig`,
  and a published `track_lesson_mappings` row, authored the same way
  `tools/seed-a02-lesson.ts` / `tools/seed-a06-lesson.ts` already do it, plus a new
  `tangent_line` template `question_versions` row for D06's skill (same seeding pattern).
- On-demand regeneration during Practise for `tangent_line` specifically: new plumbing in
  `service.ts` (today only Demonstrate ever calls `generateInstance`, and only once the
  curated pool is exhausted). Scoped narrowly so every other activity type's Practise
  behavior is untouched.

## Non-goals (v1)

- No app-wide re-theming — only this page family uses the new color/type tokens.
- No multi-turn AI memory. The tutor chat is request/response per message, not persisted
  across page loads (same spirit as the existing single-shot `explainStep`).
- No "secant line" or "circle intersection" modes. The mockup's JS references
  (`sliderDeltaX`, `circleRadius`, `secantLine`, `intersectionsGroup`, `s1Dot`/`s2Dot`,
  `step1Feedback`/`step2Feedback`/`solutionContent`) are **dead code in the source
  mockup** — none of those elements exist in the shipped `code.html`'s markup. Only the
  single tangent-line mode that's actually wired to visible markup is in scope.
- No real "Gem" (bookmark) feature and no real notifications. Neither exists anywhere in
  the app today; the mockup's bell badge and bookmark toggle are purely decorative in the
  source. Per the project's no-fake-functionality rule, v1 omits both rather than shipping
  a button that looks functional but isn't. ("Skip" is real and already exists — that one
  stays.)
- No new design-system infrastructure (no theme switcher, no per-user styling). The new
  tokens are scoped via a wrapper class/local Tailwind config, same mechanism the mockup
  itself uses, just folded into this app's existing Tailwind build instead of the
  mockup's standalone `cdn.tailwindcss.com` setup.

## Constraints

- Must reuse existing patterns, not duplicate them: the generator dispatch in
  `generate.ts`, the grading dispatch in `actions.ts`, the validator module layout in
  `src/lib/validation/`, the seed-script pattern (`tools/seed-a02-lesson.ts`) for
  authoring D06's template question, and the `aiExplainAvailable`
  feature-detection/env-gating convention for any new paid AI call.
- `activityTypeEnum` is a Postgres enum — adding `"tangent_line"` is an additive
  migration, never touching the three existing values.
- `answerKey` stays server-only (never sent to the client) — same rule already documented
  for `EquationTransformAnswerKey`/`ExpressionSimplifyAnswerKey`. The question's public
  `config` (sent to the client to render the graph and problem text) must carry the real
  `a, b, c, x₀` — it is not secret, since the student is meant to read `f(x)` directly off
  the problem card.
- The AI tutor call is a real, ongoing per-call cost. It must have the same kind of
  guardrails `explainStep` already has: env-gated, daily-cap-per-user, logged, cheap model,
  and must never reveal the specific numeric final answer for the active question — only
  explain method/concept, exactly like `explainStep`'s existing instruction not to give
  away the solution.
- Keep the existing app shell: the real `SidebarNav`/`AppLayout` sidebar stays. This page
  does not render its own competing sidebar; its own top bar (breadcrumb, streak/XP
  chips, avatar) renders inside the content area the shell already provides.

## Decisions made (the user's)

- Port the new Nordic palette/typography as-is for this page, even though it won't match
  the rest of the app yet.
- Build the full randomized generator, not a fixed single exercise.
- Build a real, minimal XP ledger rather than omitting XP or faking it — hooked into the
  shared correctness pipeline so it's real **app-wide**, not scoped to just this lesson.
- Wire the AI tutor panel to a real lightweight chat action rather than leaving it
  scripted or cutting it from v1.
- Author and publish D06's lesson content as part of this work, rather than leaving the
  page unreachable through normal navigation.
- Give Practise mode genuine on-demand regeneration for `tangent_line`, new plumbing and
  all, rather than limiting "Generer ny opgavevariant" to Demonstrate's existing
  pool-exhaustion fallback.

## Decisions made (mine — flagged for the builder-check pass, easy to override)

- **Routing**: no new top-level route. `practise`/`demonstrate` stay at their current
  URLs; the existing pages pick which runner component to render based on the current
  question's `activityType` — the existing minimal `PracticeRunner` for
  `equation_transform`/`expression_simplify`/`error_correction`, and a new
  `OpgaveloeserRunner` for `tangent_line`. "Standalone page" (the user's original framing)
  is satisfied by this being a genuinely separate component/UI, not by a separate URL.
  Both `practise` and `demonstrate` modes get the new runner (mirroring how
  `PracticeRunner` already serves both today via its `mode` prop), with hints/step-reveal
  hidden in `demonstrate` mode the same way hint tiers are already gated elsewhere.
- **XP ledger shape**: a new `xp_events` table (`userId`, `amount`, `practiceSessionQuestionId`
  unique-per-user, `createdAt`), summed on read rather than cached on `users`, written in
  the same transaction/guard `finalizeAndAdvance` uses for evidence/streak so a
  double-submit can't double-award. Flat award per correctly solved question (exact
  number is cosmetic, easy to tune later).
- **Generator ranges**: integer coefficients only in v1 (`a ∈ {-2,-1,1,2}`,
  `b, c` small integers; `x₀` an integer within the generator's own domain so the
  tangent point is always "nice"), scaled by difficulty band the same way
  `generateLinearEquation` varies equation *shape* by band. Keeps the graph well-scaled
  and the step-by-step arithmetic clean, matching this app's existing "exact by
  construction" generator philosophy.
- **AI tutor storage**: a new `ai_tutor_messages` table (separate from `aiExplanations`,
  since the shape differs — free-text question in, free-text answer out, not a
  classified-step explanation), sharing the same per-user daily cap *mechanism* as
  `explainStep` (not necessarily the same shared counter/pool — left to the builder).
- **D06 track assignment**: already handled — D06 is already inside the `D01`–`D11`
  (`stx-b`/`stx-a`) and `D01`–`D08` (`htx-b`/`htx-a`) ranges in
  `TRACK_LESSON_CODES` in `seed-curriculum-catalogue.ts`, so `track_lesson_mappings` rows
  get created the moment that seed script is re-run — no new track-assignment logic
  needed. The new work is a `tools/seed-d06-lesson.ts` (mirroring `seed-a02-lesson.ts`)
  that writes `explanationDa`, `workedExampleDa`, `exploreGeogebraConfig`, flips
  `status` to `"published"`, and inserts the new `tangent_line` template
  `question_versions` row.

## What's left to the builder

- The exact SVG math-to-pixel scaling/domain logic so the curve, tangent, and labels stay
  well-framed for any generated `a, b, c, x₀` (the mockup's is hardcoded to one function).
- Exact Tailwind token wiring for the new color system (scoped extension vs. a wrapper
  class) — whichever is cleanest given this project's existing `tailwind.config`.
- Exact XP award amount, exact daily AI-chat cap number, and the exact tutor-chat system
  prompt wording (should read like a natural extension of `explainStep`'s existing
  Danish, pedagogical, no-spoilers tone).
- Exact copy for the step-by-step reveal and problem text templates (Danish), following
  the voice already used in `tools/seed-a02-lesson.ts`/`seed-a06-lesson.ts`.
- Whether `demonstrate` mode gets the AI tutor panel at all, or only `practise` (mirroring
  how `explainStep` itself is already restricted to `practise` mode only —
  `ai-explain.ts` line 59-61 explicitly throws outside practise).
