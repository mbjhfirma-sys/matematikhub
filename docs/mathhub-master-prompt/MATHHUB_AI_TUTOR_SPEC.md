# Mathhub — AI Tutor Spec (Master Prompt, Part 10)

What's actually built, verified against the real code (all three instances read directly, not
inferred). Part 10.4 ("AI-generated exercises") is explicitly **not** covered here — the
blueprint already deferred it pending Part 7's step-validation engine existing to check
generated content against, which is now real but still only reaches 2 of 287 lessons.

## Three independent instances, one shared design

All three use `claude-haiku-4-5-20251001`, Danish system prompts, and a per-user **daily cap
of 30 calls**, checked and enforced independently per instance (not a shared budget) — the
established reasoning (per this session's own summary of prior work) is that a tutor-chat call
and a step-explain call are different enough in purpose that sharing one counter would let one
feature silently starve the other.

| Instance | File | Max tokens | Scope | Never reveals |
|---|---|---|---|---|
| Practice tutor chat | `src/lib/practice/ai-tutor-chat.ts` | 260 | Context-aware chat about the current practice question | "det konkrete facit eller den færdige løsning for denne specifikke opgave" |
| Step "explain why" | `src/lib/practice/ai-explain.ts` | 220 | One-shot explanation of *why* a specific submitted step is wrong, triggered from `MathWorkspace.tsx`'s transcript | "det korrekte facit, den korrekte værdi" — explains the *type* of error only |
| Lesson Discuss | `src/lib/lessons/discuss-actions.ts` | 260 | Open-ended Q&A scoped to a specific lesson's objective, with persisted history (`lessonDiscussionMessages`) | "de konkrete rigtige svar til quizspørgsmål i denne lektion" |

Every system prompt contains an explicit, capitalized **"ALDRIG"** (NEVER) instruction scoped
to what that specific context must protect — not a generic "don't help too much" guard, but
"never reveal this problem's actual answer" (tutor chat), "never state the correct value, only
the error type" (step-explain), "never give away this lesson's quiz answers" (discuss). This
is the real implementation of Part 10.2/10.3's "guided, not answer-revealing" requirement —
confirmed by reading the actual prompt strings, not assumed from the feature names.

All three persist their own history per user (tutor-chat and discuss each have their own
table) rather than being stateless-per-call, and all three degrade honestly when
`ANTHROPIC_API_KEY` is absent or the daily cap is hit (an error path exists, not a silent
failure) — confirmed in the lesson-discuss case by this session's own earlier browser testing.

## What Part 10 asks for that doesn't exist yet

- **Part 10.4, AI-generated exercises**: not built, deliberately. Needs the step-validation
  engine (now real for linear equations) to check generated content against *before* this is
  safe to build — otherwise a generated exercise could be silently unsolvable or have a wrong
  stated answer with nothing catching it. Still correctly deferred.
- **Tutor coverage beyond the lessons it's wired into**: the Discuss instance exists on the
  chapter player; expanding it to more lessons is a function of how many lessons have real
  content worth discussing, not a technical gap — it scales with the content-authoring pace in
  `MATHHUB_CURRICULUM_INVENTORY.md`, not with new tutor engineering.
- **Any shared "AI budget" view for a user or admin** (how many of the 30 calls they've used
  today, across which instance) — doesn't exist; each cap is enforced but not surfaced.
