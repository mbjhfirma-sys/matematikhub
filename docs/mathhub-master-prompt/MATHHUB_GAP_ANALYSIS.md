# Mathhub — Gap Analysis (Master Prompt, Phase 2 synthesis)

This document is a focused synthesis of `MATHHUB_PROJECT_AUDIT.md` (what exists) and
`MATHHUB_COMPETITOR_RESEARCH.md` (what the field does well) into a single "what's missing,
and where the real opportunity is" view. It deliberately doesn't repeat either document's
full detail — see those for evidence and sourcing.

**Correction (2026-12-05, Session Handover checkpoint)**: this document's gaps below were
written 2026-11-28/29, before the "Priority G" curriculum migration batches, the "Mine fejl"
feature, and the platform-wide math-rendering directive. Several gaps described below as
"missing" (e.g. curriculum content coverage) have materially moved since. For current, re-
verified status, read `SESSION_HANDOVER.md` at the repo root and
`MATHHUB_IMPLEMENTATION_LEDGER.md`'s tail instead of this document's counts.

**Correction (Phase 5, 2026-11-28)**: gap #1 below originally claimed method-agnostic step
validation was "missing entirely." It already existed, in a separate pre-existing
Practice/Skills subsystem the first audit pass didn't fully survey — see
`MATHHUB_PROJECT_AUDIT.md`'s own correction note and new §2a for the evidence. Gap #1 is
rewritten below to reflect what's actually missing.

## What Mathhub already has (don't rebuild these)

- A real, working curriculum data model (subject→chapter→lesson→skill, with prerequisite
  edges and skill-evidence tables already in the schema) — ahead of several researched
  competitors in data-model terms, even though the adaptive logic on top of it doesn't exist
  yet.
- A real, working step-path lesson engine with 9 content-block types, server-side answer-key
  stripping enforced at the data layer, and per-user completion persistence.
- A real, non-fake AI tutor pattern (two independent instances: practice + lesson-discuss),
  context-aware, guided rather than answer-revealing, with real daily caps — this is already
  more deliberately restrained than Photomath/Mathway's free-tier "give the full answer
  immediately" default (Group C finding), and already closer to the master prompt's own
  Part 10.2 philosophy than most researched competitors.
- A real GeoGebra integration already solving the same problem Desmos and GeoGebra (the
  competitor) both solve — no gap here, confirmed by research.
- One lesson (HF-MAT-C-01-01) with genuinely rich, varied interaction types (drag/tap
  set-membership, visual-choice, card-select, sentence-completion, classification,
  ordering) — proof the architecture *can* support Brilliant-style "interaction is the
  explanation" lessons, not just multiple choice.
- **A second, already-validated, full 287-lesson content package** (found 2026-11-29, see
  `MATHHUB_PROJECT_AUDIT.md`'s second correction) — `VALIDATION_REPORT.json` status `PASS`,
  2,583 tasks, 704 independently math-cross-checked. 31 lessons now imported from it, 20 more
  than at last writing (controlled batch, 2026-11-29 second pass — see `MATHHUB_QA_REPORT.md`).
  Don't re-author lessons this package already covers; import and review them instead.
- **A separate, mature Practice/Skills subsystem** (missed in the first audit pass — see
  the correction above): real `compute-engine`-backed step/expression validation
  (correct/valid-incomplete/arithmetic-slip/invalid-transformation/uncertain, not binary),
  a working Mistake Clinic (in-place repair, not just "try again"), a real mastery/evidence
  engine with an explicit demonstrated-independent rule and recheck intervals, difficulty-
  banded adaptive rounds, mock exams, written practice, a rubric-based oral exam, and a
  placement test. Scoped to a small named skill roster (A01/A02/A06/D06/F06/Q01–Q03/R02),
  not the 287-lesson HF C curriculum — but this is exactly the infrastructure Part 7–9 of
  the master prompt asks for. Don't rebuild it; connect the curriculum to it.

## The highest-leverage gaps, ranked

1. **The 287-lesson curriculum has no bridge to the Practice/Skills subsystem's real
   validation/mastery engine (master prompt Parts 7–9).** *(Corrected — originally
   misdiagnosed as "missing entirely"; it exists, see above.)* Method-agnostic step
   validation is both the hardest problem in the whole field (Eedi's own research:
   correct-answer flawed reasoning is far harder to detect than wrong-answer misconceptions)
   and a solved one in production (Kikora) — and Mathhub has *already solved it too*, for a
   small skill roster, disconnected from the curriculum this master prompt is scoped to.
   **This is still the single highest-leverage next investment**, but the work is
   *integration*, not invention: give the Lessons/Chapters step-path a new
   `interactive_exercise` kind (e.g. `equation_steps`) that calls the existing
   `validateLinearEquationStep`/`validateExpressionSimplification`, authored against real
   HF C "Lineære ligninger" lesson content — not a new validation engine from scratch.
2. **Content coverage: corrected 2026-11-29, then advanced by a real batch the same day.**
   At last writing: 286 of 287 had no exercises, framed as a pure authoring bottleneck. Real
   state now: **21 published, 20 awaiting publish approval, 246 untouched** — and, more
   importantly, **a second, already-validated, full 287-lesson source package physically
   exists** (`/Users/magnus1970/Downloads/Mathhub_Complete_Curriculum_Package`,
   `VALIDATION_REPORT.json` status `PASS`, 2,583 tasks, 704 independently math-cross-checked),
   and 31 lessons are now imported from it via `tools/curriculum-pipeline/
   import-package-lesson.ts` (11 from the first pass, 20 from a second controlled batch,
   chapters 1–4, 2026-11-29). **This changes the bottleneck's actual nature**: for most of
   the 246 remaining lessons, the content most likely already exists, independently
   validated — the realistic next step is controlled, batch-by-batch *import and review*
   (fast, mechanical, gated by the deterministic validator) rather than fresh pedagogical
   authoring from scratch (slow). Phase 6's own instruction (representative lessons across
   domains before scaling) is also further along than previously recorded: domain coverage
   already spans fractions, equations, percentages, function understanding, linear functions,
   geometry, trigonometry, statistics, combinatorics and probability (see
   `MATHHUB_CURRICULUM_INVENTORY.md`) — closer to "stress-tested" than "not started."
   **The publish-review tension is resolved, not just flagged**: `import-package-lesson.ts`
   v2 (2026-11-29) now submits every import for human review instead of publishing directly,
   matching the package's own "draft pending review" policy; see the roadmap's resolved P0
   row. The 11 lessons imported under v1 were deliberately left published, not retroactively
   touched. **A second, real bug surfaced and fixed during the second batch**: the package
   authors `expression`/`equation` answer fields in Python/SymPy syntax (`x**7`, `sqrt(x)`),
   which the grader's LaTeX-oriented parser either rejected outright or, worse, silently
   mis-parsed as a chain of single-letter multiplications (`sqrt(x)` → "s·q·r·t·x") — a false
   "valid" structural result masking a nonsense expression. Fixed by using each expression
   field's own pre-rendered `latex` string (already present in all 544 of them, just unused)
   and normalizing `**`→`^` for the 24 equation fields that need it (verified against the
   entire package, not just this batch: 0 remaining parse failures). A related bug in the
   same area — the grader's variable-detection was a hardcoded `x,y,a,b,c,d` list, silently
   leaving real content variables (`A`, `K`, `P`, `r`, `s`, `t`, `v`) unsubstituted, which
   would have made any such field ungradeable as correct for any student, forever — replaced
   with real extraction from the actual expression text. Neither bug affected any
   already-published lesson (checked directly); both are covered by new tests in
   `tests/answer-kinds.test.ts`. See `MATHHUB_QA_REPORT.md` for the full verification trail.
3. **No misconception taxonomy or skill-level mastery rollup.** `skillEvidence` and
   `prerequisiteEdges` exist at the schema level but nothing reads or writes them yet. Start
   small (derived from actual lesson content, per the master prompt's own Part 8.3
   instruction) rather than attempting bettermarks/Eedi-scale taxonomies immediately.
4. **No analytics/learning-event pipeline.** Needed before Part 9's recommendation engine or
   Part 17 can be built on anything real.
5. **Test coverage — partially closed, 2026-11-29**: 3 unit-test files at last writing, now
   9 — one per domain validator/content-block kind (`answer-kinds`, `curriculum-validation`,
   `graph-task`, `triangle-task`, `statistics-task`, `probability-task`, plus the original
   3). Still genuinely missing, vs. `/MathHub/web`'s component-level coverage pattern: any
   component/integration/e2e test (`@playwright/test` is a devDependency, unused) — narrower
   than first recorded, not closed.
6. ~~Global app shell has no mobile-responsive handling~~ — **Fixed, 2026-11-28**: the
   sidebar now collapses below `lg` into a hamburger + slide-over drawer
   (`MobileNavBar.tsx`), verified at 390px with no horizontal overflow.
7. ~~shadcn adoption is an open, unmade decision~~ — **Resolved, confirmed 2026-11-29**:
   shadcn's scaffolding (`components.json`, `src/lib/utils.ts`, its dependencies) is fully
   absent from the repo. Nothing left to decide.

## Where Mathhub can differentiate, not just catch up

- **Interaction-first lessons over video-first ones** (Brilliant's proof point) directly
  contradicts the one Danish direct competitor found (MatematikTutor, video-first) — this is
  a real, evidenced point of differentiation available right now, and this session's own
  01-01 lesson is already a concrete example of it.
- **Visible, trustworthy subscription/billing UX** — the one recurring, multi-year,
  cross-reviewer complaint found anywhere in this research (MatematikTutor) is not a
  pedagogy problem at all; it's a cheap, high-confidence differentiator if/when Mathhub
  has paid tiers.
- **An explicit, named misconception-authoring convention** (each wrong option tagged to a
  specific misconception at authoring time, following Eedi's practice) is cheap to adopt now
  — this session's own 01-01 exercises already did this informally; formalizing it as new
  lessons get authored costs little and compounds in value as the misconception taxonomy
  (gap #3 above) eventually gets built on top of it.

## Explicitly out of scope / not yet verified

- Current official Danish HF Matematik C examination requirements — the master prompt's own
  Part 13 demands this be verified against the Danish Ministry of Children and Education
  before building exam-center specifics; not yet done (a uvm.dk STX-level formula collection
  was incidentally found during competitor research, but the HF-specific equivalent has not
  been located or verified).
- ~~A `MATHHUB_IMPLEMENTATION_ROADMAP.md`... not yet started~~ — exists now; see that
  document directly, kept current there rather than duplicated here.
