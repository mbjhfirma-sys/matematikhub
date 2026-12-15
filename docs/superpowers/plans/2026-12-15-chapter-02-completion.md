# Chapter 02 (Brøkregning) Completion — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give chapter 02's 6 remaining lessons (HF-MAT-C-02-02 through 02-07 — 02-01 already has its own 8-family curated sequence from an earlier pass) a second, genuinely distinct exercise family each, so a practice round shows real variety instead of the same single question shape 8 times, closing the "automatic exercise variation" and "chapter 02 completion" items of the user's own standing directive. The directive's other two named items for this phase — "configuration-driven authoring" and "contextual SVGs" — are deliberately NOT this plan's job: direct inspection (below) found chapter 02 already has contextual SVGs for every lesson, and chapter 02's own content (heterogeneous per-operation wording/explanation logic) doesn't fit a config-factory shape without forcing one; both apply far more naturally to chapter 07 (percentage growth/change literally shares one algebraic shape across lessons, and has zero visual aid today), which is this phase's own next, separate plan per the directive's stated order ("chapter 02, followed by chapter 07").

**Architecture:** No new mechanism anywhere — this is pure content authored on top of infrastructure that already exists and is already proven: the `CURATED_SEQUENCES` config map (`curated-sequences.ts`), the `FractionBarDiagram`/`FractionAreaModel` visual aids (already wired into `GeneratedFractionExercise.tsx`'s `FractionVisualAid` dispatcher for every existing chapter-02 family — confirmed by reading that file directly; **"contextual SVGs" for chapter 02 are therefore already done, not a gap this plan needs to close**), and the exact "one file, several near-identical families sharing one generation helper" pattern `fraction-arithmetic.ts` already uses for its four existing operations. Every new family for lessons 02-03..06 reuses that file's existing `FractionBinaryOpParams` type, its existing `buildAdditionSubtractionCandidate`/`buildMultiplicationCandidate`/`buildDivisionCandidate`/`validateOperands`/`generateWithRetry` helpers, and the existing operations' own already-independent `referenceCheck` cross-multiplication formulas, unchanged — the only new code per family is its own real-world framing (`buildPromptDa`/`buildExplanationDa`/`buildHintsDa`), each grounded in that exact lesson's own manuscript example (quoted below), never invented. 02-02 and 02-07 each need one small, genuinely new piece of generation logic (extend-to-a-target-denominator; x-cancels-from-both-numerator-and-denominator), both already named as explicit, currently-untested learning objectives in their own lesson-context files.

**Tech Stack:** Next.js (App Router) + TypeScript, Drizzle ORM / Neon, Playwright (isolated branch only), `node:test`. No new widget, no new visual component, no DB schema change.

**Spec:** No separate spec file — this plan implements the "completion of chapter 02" item of the user's own standing directive (pasted in chat, already acted on for its "6 learning-integrity bugs" item in the practice-round-integrity-fixes plan immediately before this one), scoped by direct inspection of chapter 02's real current state (every lesson's real approved-family count, its real lesson-context file, and its real manuscript text in `tools/data/hf-matematik-c-287.json`), not assumed. Current project state: `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md`'s `§13` entry and `SESSION_HANDOVER.md`.

## Global Constraints

- Never replace or modify any of the 6 existing, approved chapter-02 families (`fraction-simplify.reduce.v1`, `fraction-arithmetic.{addition,subtraction,multiplication,division}.v1`, `fraction-algebra.simplify.v1`) — every new family is additive, alongside the existing one in that lesson's `compatibleFamilyIds` and curated sequence, never a substitute (same discipline the data-driven authoring pilot's own directive already established: "preserve all existing approved family IDs and their behavior").
- No production AI API calls — every new family goes through the existing free `dump-review-input.ts` / `apply-claude-code-reviews.ts --dry-run` path, same as Task 5 of the immediately-preceding plan.
- No production family approvals — every new family stays `unreviewed` in production (dry-run-confirmed only) until the user explicitly authorizes it, same standing rule as every family this session has touched. Verification happens only on the isolated e2e branch's own temporary approvals, following `e2e/fraction-curated-sequence.spec.ts`'s established pattern exactly.
- Each lesson's curated sequence stays **8 slots** (not 2), split across the existing family and the new one — preserves the lesson's current round length (`curatedTargetCount` = `sequence.length`) exactly as today; a 2-slot sequence would silently shrink every one of these 6 lessons' rounds from 8 questions to 2, which is the exact "a short curated sequence presents as a complete 8-question round" shape bug #5 (deferred, chapter 11) already named as a real defect, not something to reintroduce here on 6 more lessons.
- Read each lesson's own real `manuskrift`/`laeringsmaal` (`tools/data/hf-matematik-c-287.json`, matched by `underemne` title — there is no stored `catalogueCode` field in that file) before writing its new family's wording — already done once, during this plan's own drafting; the exact quotes a new family's framing is grounded in are given in that family's own task below so the implementer never has to re-derive them.
- `generateParams`'s signature stays `(rng, context, difficulty?, variant?)` (Task 5 of the preceding plan) — every new family here ignores `variant` entirely, the same as every pre-existing family besides `fraction-meaning.identify-part.v1`.

## Review Focus

- A word-problem family's generated numbers must still make sense in its own real-world framing (a chocolate bar or cake conventionally has a "nice" piece count, not an arbitrary prime denominator) — each new family's own operand-range choice is deliberately narrower than its abstract sibling's, not identical, and each task below says what that range is and why.
- `fraction-algebra.simplify-with-cancellation.v1`'s two coefficients must never be equal (that degenerates to 1/1, nothing to simplify) — the same "already fully reduced" guard `fraction-algebra.simplify.v1`/`fraction-simplify.reduce.v1` already enforce for their own degenerate case, applied here too. (Task 6's own `validateParams`.)
- `fraction-simplify.extend.v1`'s target denominator must be a genuine multiple of the original denominator, strictly greater than it — never equal (a no-op "extension") and never a non-multiple (impossible to extend to). (Task 1's own `validateParams`.)
- Every new family's `referenceCheck` must independently re-derive the expected raw numerator/denominator by its own formula, never by calling the same fraction-math helper `buildAnswerKey` already called — exactly the existing four operations' own documented discipline ("written fresh here... independent of a bug shared by both"), carried into every new sibling, not relaxed because the sibling is "just wording."
- The 6 new 8-slot curated-sequence entries must never interact with `HF-MAT-C-02-01`'s own pre-existing 8-slot entry or its just-fixed (immediately preceding plan, Task 4) "whole sequence or nothing" approval-gating behavior — each of the 6 is its own independent map entry, for a different lesson, sharing only the same `CURATED_SEQUENCES` config object. (Verified in Task 7's milestone e2e run by also re-running `fraction-curated-sequence.spec.ts`, not just the 6 new specs.)

---

### Task 1: `fraction-simplify.extend.v1` — HF-MAT-C-02-02's missing "forlæng" skill

**Manuscript grounding** (chapter 02, "Forkortelse og forlængelse af brøker" — the lesson's own `learningObjective` names BOTH "forkorte OG forlænge," and `calculationMethodsTaught` separately lists "gange tæller og nævner med samme tal for at forlænge en brøk" and "forlænge en brøk til en given nævner" as its own named method; `workedExamples` includes "1/2 = 3/6 (ganget med 3)" — none of this is tested by the one existing family, `fraction-simplify.reduce.v1`, which only ever asks the student to reduce).

**Files:**
- Modify: `src/lib/exercise-generation/families/fraction-simplify.ts` (new `FractionExtendParams` type, new `fractionSimplifyExtendFamily` export, alongside the existing `fractionSimplifyReduceFamily` — same file, same established pattern)
- Modify: `src/lib/exercise-generation/families/index.ts` (import + register the new family)
- Modify: `src/lib/exercise-generation/lesson-contexts/hf-mat-c-02-02.ts` (`compatibleFamilyIds` gains `"fraction-simplify.extend.v1"`)
- Modify: `src/lib/lessons/curated-sequences.ts` (new `HF-MAT-C-02-02` entry, 8 slots alternating `fraction-simplify.reduce.v1`/`fraction-simplify.extend.v1`)
- Modify: `src/components/lessons/GeneratedFractionExercise.tsx` (`FractionVisualAid`'s dispatcher gains a branch for the new familyId, reusing `FractionBarDiagram` on the ORIGINAL, pre-extension fraction — the same visual-aid role `fraction-simplify.reduce.v1`'s own branch already plays)
- Test: `tests/fraction.test.ts`, `tests/curated-sequences.test.ts`

**Interfaces:**
- Consumes: `FractionBarDiagram({ denominator, shaded, label? })` (unchanged, already exported).
- Produces: `fractionSimplifyExtendFamily: ExerciseFamilyDefinition<FractionExtendParams, ExactFractionAnswerKey>`, `FractionExtendParams = { numerator: number; denominator: number; targetDenominator: number }`.

- [ ] **Step 1: Write the failing unit tests**

In `tests/fraction.test.ts` (reuse this file — it already covers every other chapter-02 family):
```ts
void test("fraction-simplify.extend.v1: always a proper fraction extended to a genuine multiple of its own denominator", () => {
  const context = getLessonContext("HF-MAT-C-02-02");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`extend:${i}`);
    const p = fractionSimplifyExtendFamily.generateParams(rng, context);
    assert.ok(p.numerator >= 1 && p.numerator < p.denominator);
    assert.ok(p.targetDenominator > p.denominator);
    assert.equal(p.targetDenominator % p.denominator, 0);
  }
});

void test("fraction-simplify.extend.v1: answer key scales the numerator by the exact same factor as the denominator", () => {
  const key = fractionSimplifyExtendFamily.buildAnswerKey({ numerator: 2, denominator: 5, targetDenominator: 15 });
  assert.deepEqual(key, { kind: "exact-fraction", numerator: 6, denominator: 15 });
});

void test("fraction-simplify.extend.v1: validateParams rejects a target that is not a genuine multiple of the original denominator", () => {
  assert.ok(fractionSimplifyExtendFamily.validateParams({ numerator: 1, denominator: 4, targetDenominator: 6 }).length > 0);
  assert.ok(fractionSimplifyExtendFamily.validateParams({ numerator: 1, denominator: 4, targetDenominator: 4 }).length > 0);
});
```
In `tests/curated-sequences.test.ts`, add a case to whatever existing "each lesson's curated sequence" style assertion this file uses (see its own existing tests for the exact pattern) confirming `getCuratedSequence("HF-MAT-C-02-02")` has 8 slots and includes both familyIds.

- [ ] **Step 2: Run them to verify they fail**

Run: `npm test`
Expected: FAIL — `fractionSimplifyExtendFamily` doesn't exist yet; `HF-MAT-C-02-02` has no curated sequence yet.

- [ ] **Step 3: Implement**

In `fraction-simplify.ts`, add alongside the existing code (do not modify `fractionSimplifyReduceFamily` itself):
```ts
export type FractionExtendParams = { numerator: number; denominator: number; targetDenominator: number };

function buildExtendCandidate(rng: Rng): FractionExtendParams {
  const d = randInt(rng, 2, 8); // same legible-visual cap fractionSimplifyReduceFamily already uses
  const n = randInt(rng, 1, d - 1);
  const factor = randInt(rng, 2, 4);
  return { numerator: n, denominator: d, targetDenominator: d * factor };
}

function validateExtendParams(params: FractionExtendParams): string[] {
  const issues: string[] = [];
  if (params.denominator <= 0 || params.targetDenominator <= 0) issues.push("denominators must be positive");
  if (params.numerator <= 0 || params.numerator >= params.denominator) issues.push("numerator must describe a proper fraction");
  if (issues.length > 0) return issues;
  if (params.targetDenominator <= params.denominator) issues.push("targetDenominator must be strictly greater than denominator");
  else if (params.targetDenominator % params.denominator !== 0) issues.push("targetDenominator must be a multiple of denominator");
  return issues;
}
```
`buildPromptDa`: "Forlæng brøken {numerator}/{denominator}, så nævneren bliver {targetDenominator}." `buildAnswerKey`: `{ kind: "exact-fraction", numerator: numerator * (targetDenominator / denominator), denominator: targetDenominator }` — no shared helper call, this IS the independent formula. `referenceCheck`: recompute `factor = targetDenominator / denominator` and cross-check `answerKey.numerator === numerator * factor && answerKey.denominator === targetDenominator` via `verifyExactFraction` (pass `numerator * factor`, `targetDenominator` as the raw pair — same independence shape the existing four operations use, just against a trivial-but-still-separate formula). `buildExplanationDa`: name the factor explicitly ("Gang tæller og nævner med {factor}: ..."). `buildHintsDa`: "Find hvor mange gange større den nye nævner er end den gamle, og gang tælleren med det samme tal."

Register in `families/index.ts` (import + add to `ALL_FAMILIES`). Add `"fraction-simplify.extend.v1"` to `HF-MAT-C-02-02`'s `compatibleFamilyIds`. Add to `curated-sequences.ts`:
```ts
"HF-MAT-C-02-02": [
  { familyId: "fraction-simplify.reduce.v1" },
  { familyId: "fraction-simplify.extend.v1" },
  { familyId: "fraction-simplify.reduce.v1" },
  { familyId: "fraction-simplify.extend.v1" },
  { familyId: "fraction-simplify.reduce.v1" },
  { familyId: "fraction-simplify.extend.v1" },
  { familyId: "fraction-simplify.reduce.v1" },
  { familyId: "fraction-simplify.extend.v1" },
],
```
In `GeneratedFractionExercise.tsx`'s `FractionVisualAid`, add a branch for `"fraction-simplify.extend.v1"` identical in shape to the existing `"fraction-simplify.reduce.v1"` branch (same props: `denominator={p.denominator} shaded={p.numerator}`), since the visual aid shows the ORIGINAL fraction being extended, same role as it plays for reduce.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Run the free Claude-Code-review dry-run**

Run `tools/curriculum-pipeline/dump-review-input.ts fraction-simplify.extend.v1`, write a report to `docs/mathhub-master-prompt/claude-code-reviews/fraction-simplify.extend.v1.json` following the existing reports' own schema (see `fraction-meaning.identify-part.v1.json` for the exact shape), then confirm `apply-claude-code-reviews.ts --dry-run fraction-simplify.extend.v1` → "WOULD APPROVE". No production write.

- [ ] **Step 6: Commit**

```bash
git add src/lib/exercise-generation/families/fraction-simplify.ts src/lib/exercise-generation/families/index.ts src/lib/exercise-generation/lesson-contexts/hf-mat-c-02-02.ts src/lib/lessons/curated-sequences.ts src/components/lessons/GeneratedFractionExercise.tsx tests/fraction.test.ts tests/curated-sequences.test.ts docs/mathhub-master-prompt/claude-code-reviews/fraction-simplify.extend.v1.json
git commit -m "feat: add fraction-simplify.extend.v1, closing HF-MAT-C-02-02's missing forlæng skill"
```

---

### Task 2: `fraction-arithmetic.addition-chocolate.v1` — HF-MAT-C-02-03's own chocolate-bar framing

**Manuscript grounding** ("Addition af brøker": *"Her har jeg to [chokoladeplader]... Fra den første tager jeg ét stykke, og fra den anden tager jeg tre. Tilsammen har jeg fire sjettedele af én plade."* — adapted here to two chocolate bars of possibly different kinds, since the existing family's own operand generator (reused unchanged) draws different denominators ~60% of the time; "two different kinds of chocolate, pieced differently" keeps the framing honest for both the same- and different-denominator cases the lesson actually teaches).

**Files:**
- Modify: `src/lib/exercise-generation/families/fraction-arithmetic.ts` (new `fractionAdditionChocolateFamily` export, reusing `buildAdditionSubtractionCandidate`/`validateOperands`/`generateWithRetry` as-is)
- Modify: `src/lib/exercise-generation/families/index.ts`
- Modify: `src/lib/exercise-generation/lesson-contexts/hf-mat-c-02-03.ts` (`compatibleFamilyIds` gains the new id)
- Modify: `src/lib/lessons/curated-sequences.ts` (new `HF-MAT-C-02-03` 8-slot entry)
- Modify: `src/components/lessons/GeneratedFractionExercise.tsx` (`FractionVisualAid` branch — add the new familyId to the existing `addition.v1 || division.v1 || subtraction.v1` condition's sibling list, same two-`FractionBarDiagram` rendering)
- Test: `tests/fraction.test.ts`, `tests/curated-sequences.test.ts`

**Interfaces:**
- Consumes: `FractionBinaryOpParams`, `buildAdditionSubtractionCandidate`, `validateOperands`, `generateWithRetry`, `addFractions` (all already in `fraction-arithmetic.ts`, unchanged).
- Produces: `fractionAdditionChocolateFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey>` — same params/answer-key shape as `fractionAdditionFamily`, deliberately (it is the same mathematics; only the prompt/explanation/hints differ).

- [ ] **Step 1: Write the failing unit test**

```ts
void test("fraction-arithmetic.addition-chocolate.v1: same math as the abstract addition family, different wording", () => {
  const context = getLessonContext("HF-MAT-C-02-03");
  const rng = createRng("chocolate:1");
  const params = fractionAdditionChocolateFamily.generateParams(rng, context);
  assert.equal(fractionAdditionChocolateFamily.validateParams(params).length, 0);
  const key = fractionAdditionChocolateFamily.buildAnswerKey(params);
  assert.deepEqual(key, fractionAdditionFamily.buildAnswerKey(params));
  assert.ok(fractionAdditionChocolateFamily.buildPromptDa(params).toLowerCase().includes("chokolade"));
});
```
Plus the curated-sequence 8-slot/both-familyIds assertion for `HF-MAT-C-02-03`, same pattern as Task 1.

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test` — Expected: FAIL (family doesn't exist).

- [ ] **Step 3: Implement**

```ts
export const fractionAdditionChocolateFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.addition-chocolate.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-03"],
  requiredConcepts: ["faellesnaevner", "addition-af-broeker"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "real_world_application"],
  generateParams: (rng) => generateWithRetry(rng, buildAdditionSubtractionCandidate),
  validateParams: validateOperands,
  referenceCheck: fractionAdditionFamily.referenceCheck,
  buildPromptDa(params) { /* chocolate-bar framing, naming both operands' own denominators explicitly since they may differ */ },
  buildAnswerKey: fractionAdditionFamily.buildAnswerKey,
  buildExplanationDa(params) { /* same fællesnævner method, phrased against the chocolate-bar story */ },
  buildHintsDa: fractionAdditionFamily.buildHintsDa,
  buildMisconceptionFeedbackDa: fractionAdditionFamily.buildMisconceptionFeedbackDa,
};
```
(Reusing `fractionAdditionFamily`'s own `referenceCheck`/`buildAnswerKey`/`buildHintsDa`/`buildMisconceptionFeedbackDa` directly, since those are pure math/feedback logic independent of wording — only `buildPromptDa`/`buildExplanationDa` need new bodies. This still satisfies the Review Focus's "independent referenceCheck" bar, since that function is `fractionAdditionFamily`'s own already-independent one, not a new copy that could drift.) Register, wire `compatibleFamilyIds`, curated sequence (8 slots, alternating with `fraction-arithmetic.addition.v1`), and the `FractionVisualAid` branch (add this familyId into the existing three-operation `||` condition).

- [ ] **Step 4: Run tests to verify they pass** — Run: `npm test` — Expected: PASS.

- [ ] **Step 5: Claude-Code-review dry-run** — same as Task 1, for `fraction-arithmetic.addition-chocolate.v1`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/exercise-generation/families/fraction-arithmetic.ts src/lib/exercise-generation/families/index.ts src/lib/exercise-generation/lesson-contexts/hf-mat-c-02-03.ts src/lib/lessons/curated-sequences.ts src/components/lessons/GeneratedFractionExercise.tsx tests/fraction.test.ts tests/curated-sequences.test.ts docs/mathhub-master-prompt/claude-code-reviews/fraction-arithmetic.addition-chocolate.v1.json
git commit -m "feat: add fraction-arithmetic.addition-chocolate.v1 for HF-MAT-C-02-03's exercise variety"
```

---

### Task 3: `fraction-arithmetic.subtraction-cake.v1` — HF-MAT-C-02-04's own cake framing

**Manuscript grounding** ("Subtraktion af brøker": *"Her har vi en kage, som er delt i otte lige store stykker. Seks af stykkerne ligger på fadet. Jeg fjerner to af dem."*).

Same shape as Task 2, mirrored onto subtraction:
- **Files/Interfaces:** identical pattern — `fractionSubtractionCakeFamily` in `fraction-arithmetic.ts`, reusing `buildAdditionSubtractionCandidate`/`validateOperands`/`fractionSubtractionFamily`'s own `referenceCheck`/`buildAnswerKey`/`buildHintsDa`/`buildMisconceptionFeedbackDa`; `supportedLessonCodes: ["HF-MAT-C-02-04"]`.
- **Step 1-2:** same test shape as Task 2 (swap `addition`→`subtraction`, `chocolate`→`cake`, assert `buildPromptDa(...).toLowerCase().includes("kage")`).
- **Step 3:** cake-slices framing — "en kage delt i {aD} stykker, hvoraf {aN} ligger tilbage efter at {?} er spist" or a direct mirror of the manuscript's own "6 stykker, fjerner 2" shape generalized to the drawn operands; since the existing candidate builder can draw two DIFFERENT denominators ~60% of the time, frame as two separate cakes of different slice-counts when `aD !== bD` (same resolution Task 2 used for addition).
- **Steps 4-6:** identical pattern to Task 2's own.

---

### Task 4: `fraction-arithmetic.multiplication-groups.v1` — HF-MAT-C-02-05's own area-model framing

**Manuscript grounding** ("Multiplikation af brøker": *"Her har vi et rektangel... Jeg deler det lodret i tre lige store dele og farver to af dem... Nu vil jeg finde halvdelen af de to tredjedele."* — the lesson's own `laeringsmaal` explicitly names explaining the calculation "visuelt ved hjælp af eksempelvis arealmodeller," which `FractionAreaModel` (already wired to the existing `fraction-arithmetic.multiplication.v1` family) already does; this new family reuses the exact same visual, with wording that narrates the area-model story directly instead of the existing family's plain "beregn og forkort" instruction).

- **Files/Interfaces:** `fractionMultiplicationGroupsFamily` in `fraction-arithmetic.ts`, reusing `buildMultiplicationCandidate`/`validateOperands`/`fractionMultiplicationFamily`'s own `referenceCheck`/`buildAnswerKey`/`buildHintsDa`/`buildMisconceptionFeedbackDa`; `supportedLessonCodes: ["HF-MAT-C-02-05"]`. `FractionVisualAid` branch: add this familyId alongside `"fraction-arithmetic.multiplication.v1"` in its existing condition (same `FractionAreaModel` rendering, zero new visual code).
- **Step 1-2:** same shape as Task 2, asserting `buildPromptDa(...)` names "del" or "areal" and that the answer key matches `fractionMultiplicationFamily.buildAnswerKey(params)`.
- **Step 3:** prompt directly instructs the student to use the area-model reasoning the manuscript walks through — e.g. "Du finder {aN}/{aD} af en helhed, og derefter {bN}/{bD} af DET resultat — forestil dig et rektangel delt i et gitter, som i videoen. Hvor stor en del af hele rektanglet får du?"
- **Steps 4-6:** identical pattern to Task 2's.

---

### Task 5: `fraction-arithmetic.division-measuring.v1` — HF-MAT-C-02-06's own water-jug framing

**Manuscript grounding** ("Division af brøker": *"Her har vi én liter vand i en kande. Jeg har også et lille glas, der rummer en fjerdedel liter. Hvor mange af de små glas kan vi fylde?"* — "measurement division," how many times the divisor fits in the dividend).

- **Files/Interfaces:** `fractionDivisionMeasuringFamily` in `fraction-arithmetic.ts`, reusing `buildDivisionCandidate`/`validateOperands`/`fractionDivisionFamily`'s own `referenceCheck`/`buildAnswerKey`/`buildHintsDa`; `supportedLessonCodes: ["HF-MAT-C-02-06"]`. `FractionVisualAid`: add to the existing addition/division/subtraction condition (same two-bar rendering — one bar for the total liquid, one for the glass size, matching `buildDivisionCandidate`'s own `aN/aD`, `bN/bD` shape).
- **Step 1-2:** same shape as Task 2, asserting the prompt mentions "liter"/"glas" and the answer matches `fractionDivisionFamily.buildAnswerKey(params)`.
- **Step 3:** "Du har {aN}/{aD} liter saft [or `aN` liter when `aD === 1`, matching the existing family's own whole-dividend case]. Et glas rummer {bN}/{bD} liter. Hvor mange glas kan du fylde helt?"
- **Steps 4-6:** identical pattern to Task 2's.

---

### Task 6: `fraction-algebra.simplify-with-cancellation.v1` — HF-MAT-C-02-07's own harder, documented case

**Manuscript grounding** ("Brøker med bogstaver": *"Nu skriver jeg seks x over tre x. Her kan jeg forkorte med både tre og x, så resultatet bliver 2. Men der er en vigtig betingelse: x må ikke være nul."* — `fraction-algebra.simplify.v1`'s own doc comment already names this exact case as deliberately out of its scope: *"the manuscript's harder case ('6x/3x = 2...'), where x cancels away entirely, ... is left out of this version rather than silently mishandled — a scoped boundary."* This family is that boundary, closed).

**Files:**
- Modify: `src/lib/exercise-generation/families/fraction-algebra.ts` (new `FractionAlgebraCancellationParams = { coeffA: number; coeffB: number }` — the family's x-coefficient in the numerator and in the denominator respectively, e.g. `coeffA=6, coeffB=3` for "6x/3x"; new `fractionAlgebraCancellationFamily`)
- Modify: `src/lib/exercise-generation/families/index.ts`
- Modify: `src/lib/exercise-generation/lesson-contexts/hf-mat-c-02-07.ts`
- Modify: `src/lib/lessons/curated-sequences.ts` (new `HF-MAT-C-02-07` 8-slot entry)
- `FractionVisualAid`: no new branch — matches the existing `fraction-algebra.simplify.v1` branch's own plain math-text rendering; extend that branch's condition to include the new familyId too (same `({p.coeffA}x)/{coeffB}x` style text, adjusted for this params shape).
- Test: `tests/fraction.test.ts`, `tests/curated-sequences.test.ts`

**Interfaces:**
- Produces: `fractionAlgebraCancellationFamily: ExerciseFamilyDefinition<FractionAlgebraCancellationParams, ExactFractionAnswerKey>` — answer key is the fully-reduced `coeffA/coeffB` pair (x cancels entirely; a denominator of 1 is a valid, correctly-reducible answer, e.g. "6x/2x" → "3/1", i.e. just "3").

- [ ] **Step 1: Write the failing unit tests**

```ts
void test("fraction-algebra.simplify-with-cancellation.v1: the x factor cancels, leaving the reduced coefficient ratio", () => {
  const key = fractionAlgebraCancellationFamily.buildAnswerKey({ coeffA: 6, coeffB: 3 });
  assert.deepEqual(key, { kind: "exact-fraction", numerator: 2, denominator: 1 });
});

void test("fraction-algebra.simplify-with-cancellation.v1: validateParams rejects equal coefficients (degenerates to 1/1)", () => {
  assert.ok(fractionAlgebraCancellationFamily.validateParams({ coeffA: 4, coeffB: 4 }).length > 0);
});

void test("fraction-algebra.simplify-with-cancellation.v1: real diversity across many draws, always properly reduced", () => {
  const context = getLessonContext("HF-MAT-C-02-07");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`cancellation:${i}`);
    const params = fractionAlgebraCancellationFamily.generateParams(rng, context);
    assert.equal(fractionAlgebraCancellationFamily.validateParams(params).length, 0);
    const key = fractionAlgebraCancellationFamily.buildAnswerKey(params);
    assert.equal(gcd(key.numerator, key.denominator), 1);
  }
});
```

- [ ] **Step 2: Run them to verify they fail** — Run: `npm test` — Expected: FAIL.

- [ ] **Step 3: Implement**

```ts
export type FractionAlgebraCancellationParams = { coeffA: number; coeffB: number };

function buildCancellationCandidate(rng: Rng): FractionAlgebraCancellationParams {
  const coeffA = randInt(rng, 2, 12);
  let coeffB = randInt(rng, 2, 12);
  if (coeffB === coeffA) coeffB = coeffA === 12 ? coeffA - 1 : coeffA + 1;
  return { coeffA, coeffB };
}

function validateCancellationParams(params: FractionAlgebraCancellationParams): string[] {
  const issues: string[] = [];
  if (params.coeffA <= 0 || params.coeffB <= 0) issues.push("coefficients must be positive");
  else if (params.coeffA === params.coeffB) issues.push("equal coefficients degenerate to 1/1 — nothing to simplify");
  return issues;
}
```
`buildPromptDa`: "Forkort brøken ({coeffA}x)/({coeffB}x) mest muligt (husk at nævne betingelsen for x). Skriv svaret som en brøk, fx \"2/1\" hvis resultatet er et helt tal." `buildAnswerKey`: `{ kind: "exact-fraction", numerator: coeffA / gcd(coeffA, coeffB), denominator: coeffB / gcd(coeffA, coeffB) }`. `referenceCheck`: `verifyExactFraction(answerKey.numerator, answerKey.denominator, coeffA, coeffB, true)` (same independent cross-multiplication shape every sibling family already uses). `buildExplanationDa`: explicitly restates the "x ≠ 0" condition, mirroring the manuscript's own sentence. `buildHintsDa`: "x er en fælles faktor i både tæller og nævner (så længe x ikke er nul) — forkort ligesom med tal: find den største fælles faktor for {coeffA} og {coeffB}, og forkort x væk helt."

Register, wire `compatibleFamilyIds` for `HF-MAT-C-02-07`, add the 8-slot curated sequence (alternating with `fraction-algebra.simplify.v1`), extend the existing `FractionVisualAid` branch's condition.

- [ ] **Step 4: Run tests to verify they pass** — Run: `npm test` — Expected: PASS.

- [ ] **Step 5: Claude-Code-review dry-run** — same pattern, for `fraction-algebra.simplify-with-cancellation.v1`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/exercise-generation/families/fraction-algebra.ts src/lib/exercise-generation/families/index.ts src/lib/exercise-generation/lesson-contexts/hf-mat-c-02-07.ts src/lib/lessons/curated-sequences.ts src/components/lessons/GeneratedFractionExercise.tsx tests/fraction.test.ts tests/curated-sequences.test.ts docs/mathhub-master-prompt/claude-code-reviews/fraction-algebra.simplify-with-cancellation.v1.json
git commit -m "feat: add fraction-algebra.simplify-with-cancellation.v1, closing HF-MAT-C-02-07's own documented scope gap"
```

---

## Milestone verification (once, after Task 6)

- [ ] `npx tsc --noEmit`
- [ ] `npm run lint`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] A new, single e2e spec exercising at least 2 of the 6 lessons end-to-end (temporary approvals, following `e2e/fraction-curated-sequence.spec.ts`'s own pattern) — confirms a real round actually alternates between old and new family, not just that both families exist in isolation. Full suite (`npm run test:e2e:isolated`, no filter) also re-run once here, since this touches a shared widget (`GeneratedFractionExercise.tsx`) six more families now share.
- [ ] Update `docs/mathhub-master-prompt/MATHHUB_IMPLEMENTATION_LEDGER.md` and `SESSION_HANDOVER.md`: chapter 02 is now fully varied (7/7 lessons with 2+ distinct families each), all 6 new families dry-run-approved but **not** production-approved (same standing hold as the fraction pilot's own 5), ready for chapter 07 next.
