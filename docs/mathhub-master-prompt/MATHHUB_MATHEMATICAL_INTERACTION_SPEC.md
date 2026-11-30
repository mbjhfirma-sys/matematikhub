# Mathhub — Mathematical Interaction Spec (Master Prompt, Part 6/7/11)

What interaction types actually exist today, across both of Mathhub's subsystems (see
`MATHHUB_PROJECT_AUDIT.md`'s §2a correction), how each is validated, and how to add a new one
— written from the real, shipped code, not the master prompt's own ~70-component wishlist.
Part 11.1's own instruction ("multiple choice should support learning, not dominate the
platform") is the design principle behind why there are 12 interaction types below and not one.

## Subsystem A — Lessons/Chapters step-path (`interactive_exercise` kinds)

One block type (`lesson_content_blocks.block_type = 'interactive_exercise'`), discriminated on
an inner `kind` field (`src/lib/db/schema/content-blocks.ts`), sharing one grading/completion
pipeline (`content-block-actions.ts`'s `submitInteractiveExercise`) and one answer-key-stripping
boundary (`content-blocks.ts`'s `toClientContent`). A completion row is written **only** on a
fully-correct answer — stricter than `knowledge_check`/`quiz_set`, which mark "attempted" as
done regardless of correctness (an explicit, deliberate difference, not an inconsistency).

| kind | Interaction | Validated by | Used on |
|---|---|---|---|
| `set_membership` | Click/drag a number into nested-circle number-set rings | exact option-id match | HF-MAT-C-01-01 |
| `visual_choice` | Choose among visual/worked options, each with its own explanation | exact option-id match | HF-MAT-C-01-01 |
| `card_select` | Choose one labeled card from a grid | exact option-id match | HF-MAT-C-01-01 |
| `sentence_completion` | Fill blanks in a sentence from per-blank option sets | exact option-id match per blank | HF-MAT-C-01-01 |
| `classification` | Sort several items into categories | exact option-id match per item | HF-MAT-C-01-01 |
| `ordering` | Drag (or keyboard-reorder) items into correct sequence | exact ordered-id-array match | HF-MAT-C-01-01 |
| `equation_steps` | Write each transformation as a line in a `mathlive` math-field, one line at a time | **method-agnostic**: `validateLinearEquationStep` (reused from Subsystem B, not reimplemented) classifies the line as correct / valid-but-incomplete / arithmetic-slip / invalid-transformation / uncertain — never a silent binary right/wrong | HF-MAT-C-05-06 |

Plus `interactive_explore` (a separate, *ungraded* block type, not an `interactive_exercise`
kind): embeds `GeoGebraApplet` with authored `setupCommands`, optional `viewBounds`/`colors`/
`perspective`/`showAlgebraInput`. Ungraded by design — pair it with a `knowledge_check` or
`quiz_set` block for the graded half, as HF-MAT-C-16-02 does.

**Adding a new `interactive_exercise` kind** (the real steps, confirmed by having just done it
for `equation_steps`):
1. Add the variant to `InteractiveExerciseContent` (schema, answer-key-bearing) and
   `ClientInteractiveExerciseContent` (library, answer-key-stripped) in parallel.
2. Add its case to `toClientContent()`'s switch.
3. Add `InteractiveExerciseAnswer`/`InteractiveExerciseResult` variants.
4. Add the grading `case` to `submitInteractiveExercise` — reuse an existing validator if the
   mathematical skill already has one (check `src/lib/validation/` and Subsystem B below
   *first* — this session shipped a validator-reuse, not a new validator, for exactly this
   reason).
5. Build the UI component. If it needs `mathlive`, copy `MathWorkspace.tsx`'s/
   `EquationStepsExercise.tsx`'s established pattern verbatim (the `declare module "react"`
   JSX augmentation, the `MathfieldElement.decimalSeparator` guard, `suppressHydrationWarning`
   on `<math-field>`) rather than re-deriving it.
6. Wire the dispatcher case in `InteractiveExercises.tsx`; reuse `exercise-ui.tsx`'s
   `ExerciseLabel`/`FeedbackLine`/`HintBlock` rather than rebuilding chrome.
7. If the new kind can feed real mastery evidence (not just a lesson-local completion), see
   `MATHHUB_ADAPTIVE_LEARNING_SPEC.md`'s skill-bridge pattern.

## Subsystem B — Practice system (`activity_type` enum)

Pre-dates this session (see the audit's correction). Free-form `mathlive` input graded via
`gradeSingleFieldSubmission` (`practice/grading.ts`), which dispatches on `activityType`:

| activityType | What it asks | Validated by |
|---|---|---|
| `equation_transform` | Solve a linear equation, show your working | `validateLinearEquationStep` (`src/lib/validation/linear-equations.ts`) — roots counted via `solve()`; >1 root ⇒ invalid_transformation (structurally different equation, e.g. an accidental x²), 1 wrong root ⇒ arithmetic_slip, exact root but not isolated ⇒ valid_incomplete |
| `expression_simplify` | Simplify/reduce an expression to a target form | `validateExpressionSimplification` (`src/lib/validation/expression-simplify.ts`) — value-equal via `simplify()`, distinguishes "right value, parens not expanded yet" (valid_incomplete) from a genuine value mismatch (arithmetic_slip) |
| `tangent_line` | Find a tangent line's equation | same `ValidationResult` shape, graded via the shared dispatcher |
| `modelling_task` | A real-world word problem with several related numeric sub-answers | its own 3-field validator (`validateModellingTask`), not the single-LaTeX dispatcher — see `src/components/workspace/ModellingTaskWorkspace.tsx` |
| `error_correction` | A worked solution with one deliberately wrong step; find and fix it | the student edits the shown (wrong) solution in place; graded the same way as the skill's normal activity type once resubmitted — `MathWorkspace.tsx`'s `shownSolutionSteps` prop renders the flawed worked example above the input |

All five share `MathWorkspace.tsx`'s transcript UI (`StepFeedback[]`, per-result icon/color/
label — `EquationStepsExercise.tsx` deliberately mirrors this same visual language rather than
inventing a second one) and the Mistake Clinic retry contract (`practice/actions.ts`): a wrong
**Practise**-mode answer stays on the same question for in-place repair; **Demonstrate** mode
finalizes and advances immediately either way (independent-evidence contract — see the
adaptive-learning spec for why these modes feed the evidence engine differently).

## What's confirmed still missing, platform-wide

Graph/geometry **construction** exercises where the student builds something (not just views
a pre-built GeoGebra construction) and gets it checked — `src/lib/geogebra/evaluate.ts`'s
`runGeoGebraChecks(api, checks)` already exists for exactly this (runs boolean check
expressions against the live applet's own state) but has **no caller** in either subsystem
yet; written-explanation grading (free text, not a formula); and anything from Part 11.1's
list beyond the 12 interaction types above (e.g. dedicated data-entry/spreadsheet-style
exercises for the statistics kernestof). None of these should be built as a batch — per Part
64/7.2 and this session's own repeated pattern, each should be proven narrow-and-real on one
lesson before generalizing, the same way `equation_steps` and `interactive_explore` were.
