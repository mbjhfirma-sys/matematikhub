# Mathhub — Educational Quality Audit (Batch A's 30 families)

**This is an internal engineering audit, not independent human educator approval.** It checks
mathematical correctness, manuscript alignment, Danish phrasing, and genuine pedagogical
interaction against the author's own judgment and the real manuscript source
(`tools/data/hf-matematik-c-287.json`). A qualified HF mathematics teacher has not reviewed this
content; every family remains `unreviewed` in `exercise_family_approvals` regardless of what this
document finds.

Written 2026-11-30, auditing all 30 families registered as of that date (Batch A: chapters 01–04).

## Method

For each family: re-read its actual source file (`buildPromptDa`/`buildExplanationDa`/
`buildHintsDa`/the widget that renders it), compare against the real manuscript text for its
lesson, and judge it against the master prompt's own standard — genuine mathematical interaction
and a human explanation of *why*, not a generic question with a decorative illustration bolted on.
Manuscript quotes below are verbatim from the source file, used to show (not just assert) the
alignment or the gap.

## Headline finding: a real split between "genuine interaction" and "traditional Q&A" families

Of the 30 families, roughly **12 are a bare "read a prompt, type one number" task with no
illustration and no exploration before answering** — exactly the pattern the directive asked this
audit to find. All 12 share `GeneratedNumericExercise`, which (before this pass) rendered nothing
but the prompt and an input box. The other **18 have a genuine visual, a multi-stage interaction,
or a real algebraic-expression input** — fraction bars/area models, a JSXGraph triangle board, a
number line diagram, multi-select classification chips, MathLive expression entry, or a two-
solution equation widget.

This is not evenly bad — see the per-family notes below — but it means roughly 40% of Batch A is,
honestly, closer to a traditional question-and-answer page than to "genuine mathematical
interaction." Two concrete fixes were made this pass (below); the rest are catalogued as
prioritized future work, not silently accepted.

## Fixed this pass

- **`power-meaning.evaluate.v1` (HF-MAT-C-03-01)** — the manuscript's own opening line is "Jeg
  skriver det ud som en multiplikation: 2 gange 2 gange 2 gange 2" (I write it out as a
  multiplication: 2 times 2 times 2 times 2) — the lesson's entire point is that a power **is**
  repeated multiplication. The exercise asked "Beregn: 2³" with nothing shown until after the
  student answered (the expansion lived only in `buildExplanationDa`, never in the prompt itself).
  Now the expansion is shown as part of the exercise itself (`formatExpandedForm`, shared by both
  the prompt-side illustration and the worked solution, so they can never disagree) — the student
  sees the definition being applied while still doing the arithmetic, not after.
- **Progressive hints, platform-wide** (`HintBlock` in `exercise-ui.tsx`) — `linear-equation.
  two-step.v1` and `triangle-task.sin.right-triangle.v1` already author two genuinely distinct hint
  tiers each (a general-strategy hint, then a more specific one), and the static `structured_task`
  content type already stores a `hintsDa` *array* — but every widget only ever rendered index
  `[0]`. The second tier was silently unreachable in the real UI. Fixed to reveal hints one tier at
  a time, each staying visible once shown (not a single hint, not a hide/show toggle). Verified in
  a real browser (`e2e/generated-triangle.spec.ts`) that both of `triangle-task`'s hint tiers are
  now actually reachable, in order.

## Family-by-family notes

### Chapter 01 — Tal og grundlæggende regning (arithmetic)

- `number-sets.classify.v1` — genuine multi-select interaction (a number can belong to several
  sets at once, which is the actual teaching point); hint correctly steers "start with the
  smallest set and work outward" rather than just naming the answer. **Good.**
- `number-line.integer-arithmetic.v1` — has a real visual (`NumberLineDiagram`), though it's
  static, not draggable (tracked separately as a known category-18 gap). **Good, with a known
  limitation.**
- `basic-arithmetic.four-operations.v1`, `negative-numbers.sign-rules.v1`,
  `order-of-operations.evaluate.v1`, `number-representations.convert.v1`,
  `rounding.precision.v1` — all bare numeric Q&A, no illustration. Hints are genuinely
  strategy-based ("tænk på tallinjen", "spørg: hvilket tal ganget med X giver Y") rather than
  restating the rule, which is a real strength even without a visual. **Thin interaction, but not
  thin pedagogy** — the explanatory text itself is sound; what's missing is anything to look at.

### Chapter 02 — Brøkregning (fractions)

- All 7 families (`fraction-meaning`, `fraction-simplify`, the 4 `fraction-arithmetic.*`,
  `fraction-algebra.simplify.v1`) use real visuals — `FractionBarDiagram`/`FractionAreaModel` —
  purpose-built this batch specifically because the manuscript itself describes bar/area pictures.
  `fraction-simplify.reduce.v1`'s rejection of an unreduced-but-correct answer, with a specific
  "ikke forkortet helt endnu" message, is a genuine misconception-shaped correction, not just
  "wrong." **The strongest chapter in Batch A for genuine interaction.**

### Chapter 03 — Potenser og rødder (powers and roots)

- `power-meaning.evaluate.v1` — fixed this pass (above).
- `power-rules.simplify.v1` — bare Q&A, but each of its 5 template variants has its own specific
  hint naming the actual rule being tested ("lægger du eksponenterne sammen" /
  "trækker du eksponenterne fra hinanden" / ...) rather than one generic hint for all five.
  **Thin interaction, differentiated hints.**
- `power-exponents.zero-negative.v1` — **the clearest remaining gap found this pass.** The real
  manuscript teaches this via a pattern: a table of 2³, 2², 2¹ where each step divides by the base,
  extended to 2⁰=1 and 2⁻¹=1/2. The family's own explanation instead just states the rule
  ("Et grundtal forskelligt fra 0 opløftet i 0 giver altid 1") — correct, but it teaches the *rule*,
  not the *reasoning* the lesson itself uses to derive it. This is exactly "describing the formula
  without explaining why" that the master prompt asks to avoid. **Recommended next fix**: rewrite
  `buildExplanationDa` to show the actual descending-pattern table from the params, the same way
  `formatExpandedForm` now does for power-meaning.
- `root-meaning.square-root.v1` / `root-meaning.nth-root.v1` — bare Q&A, correctly scoped to
  perfect roots only (documented). Hints are concrete and correct but don't visualize the
  "un-doing a power" relationship a simple diagram could show.
- `power-equations.isolate-root.v1` — genuine two-input interaction for the x²=k case, with an
  explicit on-screen note that a quadratic root has two solutions. **Good.**
- `scientific-notation.convert.v1` — bare Q&A, correctly scoped to one direction (documented).

### Chapter 04 — Algebra og bogstavregning (algebra)

- `algebra-basics.variable-meaning.v1` — directly mirrors the manuscript's own bus-ticket example
  ("pris pr. tur · antal ture + gebyr", matching the real "12 kroner per tur" framing almost
  verbatim) — strong manuscript alignment, but still a bare numeric-substitution Q&A with no
  visual of the real-world scenario it's drawn from.
- `algebra-basics.identify-terms.v1`, `algebra-basics.substitute-value.v1` — bare Q&A, correct and
  clearly explained, no illustration.
- `algebra-basics.combine-like-terms.v1`, `algebra-expand.distribute.v1`,
  `algebra-expand.negative-sign.v1`, `algebra-expand.binomial-product.v1` — genuine algebraic
  interaction: the student writes an actual simplified expression in a MathLive field, graded by
  real symbolic equivalence (not a multiple-choice shortcut), which is itself the "construct a
  mathematical representation" activity category, not just "guided calculation." **Good** — this
  is the one chapter where even the "no dedicated illustration" families still demand genuine
  mathematical work, not a lookup.

### Chapter 17 (pre-existing) — `triangle-task.sin.right-triangle.v1`

Already a 3-stage genuine interaction (identify the unknown side's role, pick the trigonometric
relationship, calculate) with a real JSXGraph board — the reference example the newer families
were measured against. Its second hint tier was unreachable until this pass's `HintBlock` fix.

### Chapter 05 (pre-existing) — `linear-equation.two-step.v1`

Genuine step-by-step equation writing (MathLive, each line independently validated), not
"enter the final x." Its second hint tier was also unreachable until this pass's fix.

## Cross-cutting observations

- **Danish phrasing**: spot-checked across all four chapters' prompts/hints/explanations against
  the real manuscript vocabulary (e.g. "grundtal"/"eksponent" for powers, "tæller"/"nævner" for
  fractions, "ens led" for algebra) — consistently matches the manuscript's own terms, not a
  generic textbook vocabulary substituted in. No mistranslation or unnatural phrasing found in
  this pass's spot checks.
- **Re-review on content change**: `generatorVersion` is the mechanism that forces re-review (a
  version bump always resets a family to `unreviewed`), but nothing *enforces* bumping it when a
  family's generation/explanation logic changes — it is a human discipline today, not an automated
  check. The two fixes in this very audit (`power-meaning-v1`, `exercise-ui.tsx`'s shared
  `HintBlock`) did not bump any `generatorVersion`, on the judgment that neither changed the
  mathematics or the answer key, only added/exposed material already true of the content — but
  this is exactly the kind of judgment call a future content-hash-based check could make
  mechanical instead of relying on the author remembering. Flagged as a real gap, not fixed this
  pass (meaningful scope of its own).
- **Misconception-specific feedback**: real in a few places (`fraction-simplify.reduce.v1`'s
  "correct value but not reduced" message; `number-sets.classify.v1`'s "a number can belong to
  several sets" hint) but not systematic — most wrong-answer `reason` strings are generic
  ("Ikke helt rigtigt endnu — prøv igen") rather than diagnosing *which* likely mistake was made.
  Building this out for the "thin" 12 families would do more for teaching quality than a new
  illustration would.

## Prioritized recommendations for the next pass

1. `power-exponents.zero-negative.v1`'s explanation — teach the manuscript's own descending
   pattern, not just state the rule (clear, bounded, same shape as this pass's power-meaning fix).
2. Give the "thin" numeric families real misconception-specific `reason` text where a wrong answer
   has an identifiable likely cause (e.g. a sign-flip in `negative-numbers.sign-rules.v1`, an
   order-of-operations slip in `order-of-operations.evaluate.v1`) rather than a generic retry
   message.
3. Consider a content-hash (or at minimum a lint/CI check) that flags when a family's generation
   code changed since its last approval decision, so re-review-on-change stops depending on the
   author remembering to bump `generatorVersion`.
4. A lightweight visual for at least one of the remaining bare-numeric chapter-03 families
   (root-meaning is the best candidate — "undoing a power" is naturally diagrammable) once there's
   time budget for new illustration components, not before.
