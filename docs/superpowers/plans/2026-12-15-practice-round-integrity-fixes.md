# Practice-Round Learning-Integrity Fixes — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the 6 in-scope learning-integrity bugs in the practice-round/curated-sequence machinery (ChapterPlayer's progress & completion, PracticeSession's completion gate, LessonStepPath's resume, and resolveRoundFamilyId's silent family substitution plus the identify-part subskill-coverage gap it's tangled with) before any further chapter-02 content work builds on top of them.

**Architecture:** No new mechanism anywhere — every fix reuses an existing predicate, type, or fallback path already in the codebase (`isRequiredStep`, the `reachedTarget`/`finished` distinction `practice-round-service.ts` already computes, the existing `pickApprovedFamily` fallback, `generateParams`'s existing optional-trailing-parameter convention). The one genuinely new piece — a per-slot `variant` hint on `CuratedSequenceSlot`, threaded into `generateParams` as a 4th optional argument — is the smallest extension that lets a curated sequence deliberately pick a subskill instead of leaving it to chance, which both closes the identify-part gap and gives every future curated sequence the same capability.

**Tech Stack:** Next.js (App Router) + TypeScript, Drizzle ORM / Neon, Playwright (isolated branch only), `node:test`.

**Spec:** No separate spec file — this plan implements §3 of the user's "MATHHUB — CURRICULUM PRODUCT COMPLETION..." directive (2026-12-14, pasted in chat, not committed to the repo) against the real code, confirmed by direct inspection rather than assumed from the bug list, scoped to the 6 bugs the user agreed go first; the 7th (the four 3-slot verification lessons) is explicitly deferred to when their own chapters are processed. Current project state: `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md`'s "§12" entry and `SESSION_HANDOVER.md`.

## Global Constraints

- No second session/practice engine — every fix extends the existing `practice_rounds`/`PracticeSession`/`resolveRoundFamilyId` machinery in place.
- Never silently replace a required objective with an unrelated task or award false completion (directive §3, verbatim).
- Preserve existing student history, lesson IDs and approved exercises — every change here is behavior-only; no migration, no schema change.
- No paid AI API calls for this work — all 5 tasks are deterministic code plus the existing free Claude-Code-review path for the one family file that changes (Task 5).
- Production family approvals and migrations 0031/0032 stay untouched and ungated by this plan — Task 4/5's e2e tests run only against the isolated branch's own temporary, test-scoped approvals (the established pattern in `e2e/fraction-curated-sequence.spec.ts`), same as always.
- Run the full verification set once at the end of Task 5 (`tsc`, lint, `npm test`, `npm run build`, `npm run test:e2e:isolated`), not after every task — this phase touches shared widgets (`ChapterPlayer`, `PracticeSession`, `LessonStepPath`) and exercise-generation infrastructure (`instance-store.ts`), which CLAUDE.md's own verification policy treats as a real milestone, not a per-content-change skip.

## Review Focus

- Concurrent tabs / duplicate submissions against `PracticeSession`'s completion gate (directive §5) — the root-cause condition (`finished` can be true on an early exit, with `reachedTarget` false) is exactly what Task 1's early-exit test pins; a literal two-browser-context race is a much lower-probability residual risk than the plain single-session case and isn't separately constructed here.
- A chapter where every required step is already done (`totalSteps === completedSteps`, including the degenerate `totalSteps === 0` case) — Task 3's new `allRequiredStepsDone` guard mirrors the existing, already-tested `progressPercent` zero-guard on the same line; no dedicated zero-step fixture is built since a real chapter with zero required steps isn't a realistic fixture to construct, but the guard clause itself is explicit in Task 3 Step 3.
- `LessonStepPath` resume when every block is already complete (a student revisiting a fully-finished lesson) — must land on the last block, not throw on a `findIndex` miss. (Task 2, both the partial- and all-complete cases)
- The same `familyId` appearing in more than one curated slot (identify-part appears twice in HF-MAT-C-02-01) — the new usability check must dedupe by distinct `familyId` before querying approval status; Task 4's own fixture already exercises this naturally since HF-MAT-C-02-01 is the lesson under test.
- The new `generateParams` 4th parameter (`variant`) reaching every one of the ~218 other registered families that don't declare it — must stay backward compatible (silently ignored), not a breaking signature change. (Task 5, verified via `tsc`)

---

### Task 1: PracticeSession completion gate uses `reachedTarget`, not `finished`

**Files:**
- Modify: `src/components/lessons/PracticeSession.tsx:126-131` (`handleQuestionGraded` inside `PersistedPracticeRound`)
- Test: add a case to an existing practice-round e2e spec (`e2e/fraction-curated-sequence.spec.ts` or `e2e/chapter11-pilot-session.spec.ts` — reuse whichever already gives you a startable, answerable round; check both before adding a new file)

**Interfaces:**
- Consumes: `PracticeRoundState` (already has `finished: boolean` and `reachedTarget: boolean`, from `src/lib/lessons/practice-round-actions.ts:11-31`) — no type change.
- Produces: no change to any exported signature — this is a one-condition behavior fix.

- [ ] **Step 1: Write the failing e2e test**

Start a practice round, answer questions until at least one required question remains, then click "Jeg er færdig" (early exit) instead of reaching the target. Assert the containing step is NOT marked complete (whatever UI signal `onGraded` drives — e.g. the step's checkmark, or "Næste" staying gated on that step — stays un-fired). Separately, in a fresh round, answer until the round genuinely reaches its target and assert the step DOES complete. Reuse this file's/an existing spec's own helpers for starting a round, answering a generated question, and signing up a test user (`signUpTestUser`, the lesson's `/explore` route).

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run test:e2e:isolated -- <the spec file>`
Expected: the early-exit assertion FAILS (today `handleFinishSession` itself never calls `onGraded`, so confirm which half actually fails before fixing — likely a race/second-tab nuance rather than the simple single-tab path; fix per Step 3 regardless).

- [ ] **Step 3: Change the condition**

In `handleQuestionGraded`, replace:
```ts
if (state.finished) onGraded();
```
with:
```ts
if (state.reachedTarget) onGraded();
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm run test:e2e:isolated -- <the spec file>`
Expected: PASS, both cases.

- [ ] **Step 5: Commit**

```bash
git add src/components/lessons/PracticeSession.tsx e2e/<spec file>
git commit -m "fix: practice-round completion gate requires reachedTarget, not just finished"
```

---

### Task 2: LessonStepPath restores the student's actual position on mount

**Files:**
- Modify: `src/components/lessons/LessonStepPath.tsx:69` (the `currentIndex` initial state)
- Test: add to `e2e/chapter-resume.spec.ts` (already exercises resume behavior; closes the exact gap §11's own ledger entry named — "a page reload does not restore the practice stage on its own")

**Interfaces:**
- Consumes: `initialCompletedIds: string[]`, `blocks: ClientLessonContentBlock[]` (both already props of `LessonStepPath`, unchanged).
- Produces: no signature change.

- [ ] **Step 1: Write the failing e2e tests**

On a lesson served through `LessonStepPath` (not `ChapterPlayer`) with at least 3 blocks: (a) complete the first block, reload, assert the step path opens on the second block (first not-completed), not back at the first; (b) complete every block, reload, assert it opens on the LAST block (not a crash from an exhausted `findIndex`).

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run test:e2e:isolated -- e2e/chapter-resume.spec.ts`
Expected: FAIL on (a) — reload shows block 1 again. (b) may pass by accident (block 1 happens to render without crashing) but isn't actually resuming correctly either; both get fixed by the same change.

- [ ] **Step 3: Implement the resume**

Replace:
```ts
const [currentIndex, setCurrentIndex] = useState(0);
```
with a lazy initializer that finds the first block whose id is not in `initialCompletedIds`, falling back to the last block when everything is already complete:
```ts
const [currentIndex, setCurrentIndex] = useState(() => {
  const firstIncomplete = blocks.findIndex((b) => !initialCompletedIds.includes(b.id));
  return firstIncomplete === -1 ? blocks.length - 1 : firstIncomplete;
});
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm run test:e2e:isolated -- e2e/chapter-resume.spec.ts`
Expected: PASS, both cases.

- [ ] **Step 5: Commit**

```bash
git add src/components/lessons/LessonStepPath.tsx e2e/chapter-resume.spec.ts
git commit -m "fix: LessonStepPath resumes at the first incomplete block instead of always block 0"
```

---

### Task 3: ChapterPlayer's progress and "Kapitel gennemført" both reflect every required step

**Files:**
- Modify: `src/components/lessons/ChapterPlayer.tsx` (import, the `realSteps` computation around line 173, the completion branch around lines 367-379)
- Test: add to `e2e/chapter-resume.spec.ts`

**Interfaces:**
- Consumes: `isRequiredStep(step: Pick<AfsnitStep, "blockType" | "content">): boolean`, exported from `src/lib/lessons/chapters.ts:130` (already unit-tested in `tests/chapters.test.ts` — reused as-is, not re-derived).
- Produces: no exported signature change; `allRequiredStepsDone` is a new local, not exported.

- [ ] **Step 1: Write the failing e2e test**

Using a chapter/lesson fixture with: one ungraded content step, one required `generated_practice` step placed BEFORE the chapter's structurally last step, and that last step itself ungraded — load the chapter, click directly on the LAST step in the sidebar (skipping the practice step), and assert "Kapitel gennemført" does NOT appear. Then complete the practice step properly (reach its target) and assert it DOES appear. Also assert the progress fraction ("X af Y trin") includes the practice step in Y from the start (e.g. "0 af 2 trin", not "0 af 1").

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run test:e2e:isolated -- e2e/chapter-resume.spec.ts`
Expected: FAIL — today's `SYNTHETIC_BLOCK_TYPES` exclusion drops the practice step from Y entirely, and jumping to the last step shows "Kapitel gennemført" regardless of the practice step's state.

- [ ] **Step 3: Implement**

Add `isRequiredStep` to the existing `@/lib/lessons/chapters` import. Replace:
```ts
const realSteps = chapter.afsnit.flatMap((a) => a.steps.filter((s) => !SYNTHETIC_BLOCK_TYPES.has(s.blockType)));
```
with:
```ts
const realSteps = chapter.afsnit.flatMap((a) => a.steps.filter(isRequiredStep));
```
(leave `SYNTHETIC_BLOCK_TYPES` itself in place — the auto-mark-read effect further up still needs it for `teaching_explore`'s non-DB id). Add, next to `progressPercent`:
```ts
const allRequiredStepsDone = totalSteps > 0 && completedSteps === totalSteps;
```
In the render branch that currently shows "Kapitel gennemført" gated on `canAdvancePastSelected` (the branch with no `nextFlatStep`), use `allRequiredStepsDone` instead. Leave the `canAdvancePastSelected`-gated "Næste" button (the `nextFlatStep` branch) exactly as it is — only the no-more-steps branch's condition changes.

- [ ] **Step 4: Run it to verify it passes**

Run: `npm run test:e2e:isolated -- e2e/chapter-resume.spec.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/lessons/ChapterPlayer.tsx e2e/chapter-resume.spec.ts
git commit -m "fix: ChapterPlayer counts required practice steps in progress and gates chapter completion on all of them"
```

---

### Task 4: resolveRoundFamilyId stops silently substituting a different family

**Files:**
- Modify: `src/lib/exercise-generation/instance-store.ts` (new private `isCuratedSequenceUsable`, rewritten `resolveRoundFamilyId` and `resolveFamilyForActiveInstance`, both currently around lines 149-170)
- Test: new `e2e/fraction-curated-sequence-partial-approval.spec.ts`

**Interfaces:**
- Consumes: `pickApprovedFamilyById(catalogueCode, familyId)` (private, already in this file), `getCuratedSequence`/`curatedFamilyIdForIndex` (already imported from `@/lib/lessons/curated-sequences`).
- Produces: `resolveRoundFamilyId(catalogueCode, completedCount): Promise<string | null>` — same signature, but now returns `null` whenever the lesson's curated sequence isn't **fully** approved (every distinct `familyId` in it), never a substituted family. `resolveFamilyForActiveInstance` keeps returning the same family-object-or-null shape in THIS task — Task 5 changes that shape; do not change it here.

- [ ] **Step 1: Write the failing e2e test**

In the new spec file, following `e2e/fraction-curated-sequence.spec.ts`'s own temporary-approval pattern exactly (its `beforeAll`/`afterAll`, `exploreUrl` helper), approve only 2 of HF-MAT-C-02-01's 6 fraction families for this test — `fraction-meaning.visualize.v1` and `fraction-meaning.complement.v1` — leaving `identify-part`/`build-model`/`whole-from-part`/`applied-problem` unapproved. Start a fresh round and, across all 8 questions, assert every one of them renders `visualize.v1`'s widget shape (the plain "Dit svar" numeric field) — specifically assert slot index 5 (which the sequence assigns to `complement.v1`) does NOT render `complement.v1`'s own distinct prompt/shape either, proving the fix doesn't just swap which wrong family gets substituted. Also assert the round still completes normally (reaches 8/8, no error).

- [ ] **Step 2: Run it to verify it fails**

Run: `npm run test:e2e:isolated -- e2e/fraction-curated-sequence-partial-approval.spec.ts`
Expected: FAIL — today, slot 5 (`complement.v1`, actually approved) legitimately renders as `complement.v1`, which looks "correct" for that one slot but is the inconsistent, partially-honest mix this task removes (the other 6 unapproved-family slots fall back to whichever family `pickApprovedFamily` happens to pick first).

- [ ] **Step 3: Implement**

Add, near `pickApprovedFamilyById`:
```ts
async function isCuratedSequenceUsable(catalogueCode: string): Promise<boolean> {
  const sequence = getCuratedSequence(catalogueCode);
  if (!sequence) return false;
  const distinctFamilyIds = new Set(sequence.map((slot) => slot.familyId));
  for (const familyId of distinctFamilyIds) {
    if (!(await pickApprovedFamilyById(catalogueCode, familyId))) return false;
  }
  return true;
}
```
Rewrite `resolveRoundFamilyId` to gate on it and drop the cross-slot fallback entirely:
```ts
export async function resolveRoundFamilyId(catalogueCode: string, completedCount: number): Promise<string | null> {
  if (!(await isCuratedSequenceUsable(catalogueCode))) return null;
  const slotFamilyId = curatedFamilyIdForIndex(catalogueCode, completedCount);
  const bySlot = slotFamilyId ? await pickApprovedFamilyById(catalogueCode, slotFamilyId) : null;
  return bySlot?.familyId ?? null;
}
```
Update `resolveFamilyForActiveInstance` so a `null` from `resolveRoundFamilyId` falls back to the lesson's ordinary `pickApprovedFamily` (the same honest default every non-curated lesson already gets), instead of propagating `null` (which today means "not approved" — a worse regression than the bug being fixed):
```ts
async function resolveFamilyForActiveInstance(catalogueCode: string, practiceRoundId: string | undefined) {
  if (!practiceRoundId || !getCuratedSequence(catalogueCode)) return pickApprovedFamily(catalogueCode);
  const completedCount = await countCompletedInRound(practiceRoundId);
  const familyId = await resolveRoundFamilyId(catalogueCode, completedCount);
  if (familyId && hasFamily(familyId)) return getFamily(familyId);
  return pickApprovedFamily(catalogueCode);
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm run test:e2e:isolated -- e2e/fraction-curated-sequence-partial-approval.spec.ts`
Expected: PASS. Then also re-run `e2e/fraction-curated-sequence.spec.ts` (all 6 approved) to confirm the fully-approved path still serves the full varied 8-objective sequence unchanged.

- [ ] **Step 5: Commit**

```bash
git add src/lib/exercise-generation/instance-store.ts e2e/fraction-curated-sequence-partial-approval.spec.ts
git commit -m "fix: curated sequences fall back as a whole, never substitute a different family per slot"
```

---

### Task 5: curated-sequence slots can pin a variant, closing identify-part's coverage gap

**Files:**
- Modify: `src/lib/lessons/curated-sequences.ts` (`CuratedSequenceSlot` type, new `curatedVariantForIndex`, the two identify-part slots)
- Modify: `src/lib/exercise-generation/types.ts:145` (`generateParams` signature)
- Modify: `src/lib/exercise-generation/instance-store.ts` (`resolveFamilyForActiveInstance`'s return shape, the `generateParams` call site, `getActiveExerciseInstance`)
- Modify: `src/lib/exercise-generation/families/fraction-meaning-identify-part.ts` (`buildCandidate`, `generateParams`)
- Test: `tests/curated-sequences.test.ts`, `tests/fraction.test.ts`

**Interfaces:**
- Consumes: Task 4's `resolveRoundFamilyId`/`resolveFamilyForActiveInstance`.
- Produces: `CuratedSequenceSlot = { readonly familyId: string; readonly variant?: string }`; `curatedVariantForIndex(catalogueCode: string, completedCount: number): string | undefined`; `generateParams(rng, context, difficulty?, variant?) => TParams` — the new 4th parameter every other family's own `generateParams` is free to ignore. `resolveFamilyForActiveInstance` now returns `{ family: <same family object Task 4 returned bare>; variant: string | undefined } | null` instead of a bare family — its one caller (`getActiveExerciseInstance`) is updated in this task.

- [ ] **Step 1: Write the failing unit tests**

In `tests/curated-sequences.test.ts`, add:
```ts
void test("curatedVariantForIndex: undefined for a lesson with no curated sequence", () => {
  assert.equal(curatedVariantForIndex("HF-MAT-C-99-99", 0), undefined);
});

void test("curatedVariantForIndex: HF-MAT-C-02-01's two identify-part slots cover both numerator and denominator", () => {
  assert.equal(curatedVariantForIndex("HF-MAT-C-02-01", 0), "numerator");
  assert.equal(curatedVariantForIndex("HF-MAT-C-02-01", 1), "denominator");
});
```
In `tests/fraction.test.ts`, add (keep the existing "real diversity includes both askFor values" test as-is — it pins the no-variant, standalone-usage behavior):
```ts
void test("fraction-meaning.identify-part.v1: a variant hint deterministically picks askFor regardless of rng", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 20; i++) {
    const rng = createRng(`variant-numerator:${i}`);
    assert.equal(fractionMeaningIdentifyPartFamily.generateParams(rng, context, undefined, "numerator").askFor, "numerator");
  }
  for (let i = 0; i < 20; i++) {
    const rng = createRng(`variant-denominator:${i}`);
    assert.equal(fractionMeaningIdentifyPartFamily.generateParams(rng, context, undefined, "denominator").askFor, "denominator");
  }
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npm test`
Expected: FAIL — `curatedVariantForIndex` doesn't exist yet; `generateParams` doesn't accept a 4th argument yet.

- [ ] **Step 3: Implement**

In `curated-sequences.ts`: add `variant?: string` to `CuratedSequenceSlot`; add
```ts
export function curatedVariantForIndex(catalogueCode: string, completedCount: number): string | undefined {
  const sequence = CURATED_SEQUENCES[catalogueCode];
  if (!sequence || sequence.length === 0) return undefined;
  const index = Math.min(Math.max(completedCount, 0), sequence.length - 1);
  return sequence[index].variant;
}
```
mirroring `curatedFamilyIdForIndex` exactly; set HF-MAT-C-02-01's first two slots to `{ familyId: "fraction-meaning.identify-part.v1", variant: "numerator" }` and `{ ..., variant: "denominator" }`.

In `types.ts`, extend the signature to `generateParams: (rng: Rng, context: ExerciseLessonContext, difficulty?: DifficultyLevel, variant?: string) => TParams;`.

In `instance-store.ts`: import `curatedVariantForIndex` alongside the existing `curated-sequences` import. Change `resolveFamilyForActiveInstance` to return the family together with its variant:
```ts
async function resolveFamilyForActiveInstance(catalogueCode: string, practiceRoundId: string | undefined) {
  if (!practiceRoundId || !getCuratedSequence(catalogueCode)) {
    const family = await pickApprovedFamily(catalogueCode);
    return family ? { family, variant: undefined } : null;
  }
  const completedCount = await countCompletedInRound(practiceRoundId);
  const familyId = await resolveRoundFamilyId(catalogueCode, completedCount);
  if (familyId && hasFamily(familyId)) return { family: getFamily(familyId), variant: curatedVariantForIndex(catalogueCode, completedCount) };
  const family = await pickApprovedFamily(catalogueCode);
  return family ? { family, variant: undefined } : null;
}
```
Update its one caller in `getActiveExerciseInstance` (currently `const family = await resolveFamilyForActiveInstance(...); if (!family) return {status:"not_approved",...};`) to destructure `{ family, variant }` from the result instead, and thread `variant` into the existing generation loop's call:
```ts
params = family.generateParams(rng, context, difficulty, variant);
```

In `fraction-meaning-identify-part.ts`: give `buildCandidate` an optional `variant?: string` parameter; when it's `"numerator"` or `"denominator"`, use it directly for `askFor` instead of the coin flip; otherwise keep today's `rng() < 0.5` behavior unchanged (so standalone/non-curated use of this family, if it's ever reused elsewhere, keeps today's random coverage). Thread the same optional 4th parameter through the family's own `generateParams`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test` then `npx tsc --noEmit` (the signature change touches every family file — confirm none of the other ~218 break).
Expected: PASS; zero type errors.

- [ ] **Step 5: Run the free Claude-Code-review path on the changed family**

Run this repo's existing dry-run review command (`apply-claude-code-reviews.ts --dry-run` or the equivalent named in `CLAUDE.md`'s reusable-systems index) against `fraction-meaning.identify-part.v1` — its content hash changes (the generator source changed), so its existing isolated-branch approval will go stale; confirm the dry-run still says "WOULD APPROVE" before moving on. Do not apply a real approval anywhere — stays dry-run/isolated-branch only, per the user's own "hold off, decide later" on this family's production approvals.

- [ ] **Step 6: Commit**

```bash
git add src/lib/lessons/curated-sequences.ts src/lib/exercise-generation/types.ts src/lib/exercise-generation/instance-store.ts src/lib/exercise-generation/families/fraction-meaning-identify-part.ts tests/curated-sequences.test.ts tests/fraction.test.ts
git commit -m "feat: let a curated-sequence slot pin a variant, closing identify-part's subskill-coverage gap"
```

---

## Milestone verification (once, after Task 5)

- [ ] `npx tsc --noEmit`
- [ ] `npm run lint`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm run test:e2e:isolated` (full suite — this phase touches shared widgets and exercise-generation infrastructure, so per CLAUDE.md's own policy this is a real milestone, not a per-content tweak)
- [ ] Update `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md` and `SESSION_HANDOVER.md` with what was fixed, what was deliberately deferred (the 4 three-slot verification lessons), and the "whole sequence or nothing" design call in Task 4 (flagged so it's easy to revisit once families start getting approved incrementally).
