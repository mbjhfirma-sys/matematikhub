# Student Experience Integration Correction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the already-built unified chapter flow (`/chapters/[chapterId]` → `ChapterPlayer` → `LessonStepPath`/`StepBody` → `PracticeSession`) the one path every real student reaches a lesson through, close the incorrect-answer gap so a wrong answer automatically serves a fresh equivalent problem on the same skill without granting progress, and prove both end-to-end for HF-MAT-C-02-01 and HF-MAT-C-07-01 with real screenshots from an ordinary student account against the isolated database.

**Architecture:** Nothing new is built. A prior "Critical student-facing integration audit" pass already unified the data layer (`getDynamicActivityStepBlocks` serves both `/explore` and `ChapterPlayer`), confirmed all 287 lessons belong to a chapter, and got `ChapterPlayer` rendering `generated_practice`/`teaching_explore` correctly. What it left unfinished: ~15 real navigation call sites (dashboard, progress, practice, exam-center, mine-fejl, notes, opgaveløser) still deep-link to the standalone `/lessons/[lessonId]` hub and its `/explore`/`/practise` sub-pages instead of `/chapters/[chapterId]`, so most students never reach the unified flow at all. This plan turns those three legacy routes into thin redirects into `ChapterPlayer` (deep-linked to the right lesson via a new query param), adds a visible "Vis hvad du kan" waypoint so the already-correct, deliberately-separate `/demonstrate` independent-assessment page is a planned step rather than a hidden link, and fixes the one real content gap — `GeneratedNumericExercise`/`GeneratedFractionExercise` currently let a student retry the *same* instance indefinitely after a wrong answer, with "try a new similar problem" as a manual, success-gated button, not the required automatic behavior.

**Tech Stack:** Next.js App Router (server components, `redirect()`), Drizzle/Neon read of the existing `lessons.chapterId` column, React client components (`GeneratedNumericExercise.tsx`, `GeneratedFractionExercise.tsx`), `node:test`, Playwright via `npm run test:e2e:isolated`.

**Spec:** This plan's own Goal/Architecture sections plus the two pasted user directives this session (chapter-07-continuation addenda, and "MATHHUB — STUDENT EXPERIENCE INTEGRATION CORRECTION") are the spec; both are reproduced in full in this plan's governing conversation, not re-copied here. The prior-session comments already in the touched files (`content-blocks.ts`'s "Critical student-facing integration audit", `ChapterPlayer.tsx`'s "UNIFIED LEARNING EXPERIENCE directive", `PracticeSession.tsx`'s "Learning-experience directive"/"Release-gate directive") are load-bearing project history, not this plan's own authority — they explain *why* the current code looks the way it does.

## Global Constraints

- No production DB migration, write, or family (re-)approval without the user's explicit, in-the-moment authorization — this plan's own work is additive code/config only; zero schema changes are anticipated, and if a task turns out to need one, stop and flag it rather than proceeding.
- Every Playwright run goes through `npm run test:e2e:isolated`, never bare `playwright test`/`npm run test:e2e` against production `DATABASE_URL`.
- No paid AI API calls for routine generation/review.
- All commits land on the existing `review/chapter-02-completion` branch (already pushed to `origin`, not `main`) — never `main`, never a production migration, per this session's standing instruction.
- Risk-based verification: targeted checks (`tsc`, the one touched test file) while iterating; the full suite (`tsc`, lint, `npm test`, build) once at this plan's own milestone, plus exactly one full `test:e2e:isolated` run at the very end (Task 8 already needs a real browser run; do not run the full suite twice).
- Do not create a second exercise engine, a second lesson-rendering shell, or a parallel "course interface" — `PracticeSession`/`ChapterPlayer`/`StepBody` are the one shared architecture; every task below extends or redirects into them.
- Do not satisfy any requirement by merely renaming an existing sidebar entry or route — each task's own test proves real behavior changed.
- `/demonstrate` (`src/app/(app)/lessons/[lessonId]/demonstrate/page.tsx`), `/respond` (written-practice), and `/runde` (skill-check rounds) are deliberately separate, already-correct flows and are explicitly **not** redirected or merged into the step path by this plan.
- Chapter-07 new-family authoring, config-driven scenario content, and contextual SVGs (the chapter-07-continuation directive) are explicitly deferred until after this plan lands, per the user's own "prioritize correcting this before expanding across the remaining curriculum."
- The known, pre-existing chapter-11 e2e failures (6 failing, confirmed pre-existing earlier this session) are tracked in this plan's Task 7 release manifest as a scheduled-before-final-release item; fixing them is explicitly out of this plan's own scope.

## Review Focus

- A `?lesson=` query value that does not actually belong to the chapter in the URL (stale bookmark, forged/hand-edited link, or a lesson whose chapter changed) — must fall back to the existing resume-point behavior, never crash or leak a different chapter's content.
- A student with an in-progress `practice_rounds` row when the automatic-new-instance-on-wrong-answer change ships — the round's `completedCount`/`targetCount` must not move, and no duplicate `exercise_instances` row should leak once the old (abandoned) wrong instance is superseded.
- A reviewer account (`isReviewer(user.email)`) must see exactly the same preview/"Øv dig — forhåndsvisning" behavior after this plan as before it — the redirect and waypoint changes must not alter the `isReviewerUser` branch in `getDynamicActivityStepBlocks`.
- A family that becomes `stale`/unapproved *while a student is mid-round* — `GeneratedNumericExercise`/`GeneratedFractionExercise`'s existing `not_approved` guard path must still be reachable once the automatic-retry branch is added, not short-circuited by it.
- A lesson with `chapterId === null` (the column is nullable even though all 287 real lessons currently have one) hitting the new redirect routes — must degrade to today's existing hub page, never throw.

---

## Task 1: Lesson → chapter lookup and deep-link support on `/chapters/[chapterId]`

**Files:**
- Modify: `src/lib/lessons/chapters.ts` (add `getChapterIdForLesson`)
- Modify: `src/app/(app)/chapters/[chapterId]/page.tsx` (accept `searchParams`)
- Test: `tests/chapters.test.ts` (new file if none exists for this module)

**Interfaces:**
- Produces: `getChapterIdForLesson(lessonId: string): Promise<string | null>` — a plain `lessons.chapterId` column read (`lessons` table already has this nullable FK; no join needed). Tasks 2 and later reuse this directly.
- Consumes: nothing new from earlier tasks.

- [ ] **Step 1: Write the failing test** for `getChapterIdForLesson`: given a real seeded lesson id, returns its chapter's id; given a lesson id with no row, returns `null`.

```ts
test("getChapterIdForLesson returns the lesson's chapter id", async () => {
  const chapterId = await getChapterIdForLesson(KNOWN_LESSON_ID_FIXTURE);
  assert.ok(chapterId);
});

test("getChapterIdForLesson returns null for an unknown lesson id", async () => {
  const chapterId = await getChapterIdForLesson("00000000-0000-0000-0000-000000000000");
  assert.equal(chapterId, null);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsc --noEmit && node --test tests/chapters.test.ts`
Expected: FAIL — `getChapterIdForLesson` is not exported.

- [ ] **Step 3: Implement `getChapterIdForLesson`** in `chapters.ts`: `select chapterId from lessons where id = lessonId limit 1`, return the row's `chapterId` (already nullable) or `null` if no row.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/chapters.test.ts`
Expected: PASS

- [ ] **Step 5: Extend `/chapters/[chapterId]/page.tsx`** to accept `searchParams: Promise<{ lesson?: string; step?: string }>`. When `lesson` is present AND some `afsnit[].steps[]` in the already-fetched `chapter` has that `lessonId`, use it (and `step` if it also matches a real step id on that lesson) as `initialLessonId`/`initialStepId` instead of `findResumePoint`'s result; otherwise keep today's resume-point fallback unchanged. This is query-level, read-only logic over data already fetched by `getChapterWithAfsnit` — no new query.

- [ ] **Step 6: Manually verify** by visiting `/chapters/{chapterId-for-02-01}?lesson={lesson-id-for-02-01}` in dev and confirming the player opens on that lesson, and that an unrelated/garbage `lesson` value falls back to the normal resume point without error.

- [ ] **Step 7: Commit**

```bash
git add src/lib/lessons/chapters.ts "src/app/(app)/chapters/[chapterId]/page.tsx" tests/chapters.test.ts
git commit -m "feat: add lesson-to-chapter lookup and chapter deep-link query params

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 2: Replace legacy multi-field/redundant guided-practice blocks with the curated sequence in ChapterPlayer

**Inserted 2026-12-16, taking over the Task 2 position** — per the user's own mid-plan clarification: the owner's screenshot already showed ChapterPlayer, so the navigation-redirect task (below, now Task 9) was not the primary problem. Confirmed directly against HF-MAT-C-02-01's real `lesson_content_blocks` rows: it has `video` → `worked_example` ("Løst eksempel") → `knowledge_check` ("Forstå hvorfor") plus TWO `interactive_exercise`/`kind: "structured_task"` blocks ("Udforsk", "Guidet øvelse" — confirmed genuinely multi-field: `StructuredTaskExercise.tsx` reads `content.fields`, an array). `getChapterWithAfsnit` renders every real block unconditionally, THEN appends the synthesized `generated_practice` step (the real, approved, 8-slot curated sequence) at the very end — so the curated engine never appears "under Udforsk og løs opgaver"; the two legacy blocks occupy that slot, and the real sequence lands after "Forstå hvorfor" too.

**Files:**
- Modify: `src/lib/lessons/chapters.ts` (`getChapterWithAfsnit`)
- Test: `tests/chapters.test.ts` (extend further)

**Interfaces:**
- Consumes: `getDynamicActivityStepBlocks` (existing), the `AfsnitStep`/block-type shape already defined in this file.
- Produces: nothing new for later tasks — Task 3's waypoint and Task 4's wrong-answer fix are independent of this task's own change.

- [ ] **Step 1: Write the failing test(s)** against `getChapterWithAfsnit` (or a small pure helper extracted from it, if that's cleaner given its existing DB-bound shape — implementer's call, consistent with "smallest correct change"): for HF-MAT-C-02-01 specifically (real seeded data, same pattern as Task 1's test), the returned steps for that lesson (a) do **not** include a `structured_task`-kind `interactive_exercise` block, (b) do include exactly one `generated_practice` step, and (c) that `generated_practice` step appears immediately after the lesson's last `worked_example`/`video`/`text_explanation`/`definition`/`interactive_explore` step and before its first `knowledge_check`/`quiz_set`/`summary` step. Also test the negative case on a synthetic in-memory fixture (not real data): a lesson with a `structured_task` block but NO real dynamic family available keeps that block (preserves "legitimate standalone practice... functionality" for every lesson not yet migrated to a dynamic family).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsc --noEmit && node --env-file=.env --import tsx --test tests/chapters.test.ts`
Expected: FAIL — today HF-MAT-C-02-01's steps include both `structured_task` blocks, and the `generated_practice` step is last, not positioned before "Forstå hvorfor".

- [ ] **Step 3: Implement in `getChapterWithAfsnit`.** Compute `dynamicSteps` for the lesson first (already does), determine `hasRealPractice = dynamicSteps.some(d => d.blockType === "generated_practice" && !(d.content as { preview?: unknown }).preview)`. When building `lessonBlocks`/`steps`, exclude any block whose `content.type === "interactive_exercise" && content.kind === "structured_task"` if `hasRealPractice` is true for that lesson (every other block type and every other `interactive_exercise` kind is untouched, and a lesson with no real dynamic family keeps its `structured_task` blocks exactly as before). Then, instead of always pushing `dynamicSteps` onto the end of `steps`, find `splitIndex` — the number of leading steps whose `blockType` is one of `video`/`text_explanation`/`definition`/`worked_example`/`interactive_explore` — and splice `dynamicSteps` in at that index instead of appending.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --env-file=.env --import tsx --test tests/chapters.test.ts`
Expected: PASS

- [ ] **Step 5: Run the full existing test suite** (this function is load-bearing for every chapter page):

Run: `npm test`
Expected: all pass, including `tests/chapters.test.ts`'s pre-existing `findResumePoint`/`isRequiredStep` coverage (unaffected by this change's own logic, but confirms nothing else broke).

- [ ] **Step 6: Manual proof for the acceptance target.** Using the running dev server (already up — do not start a second one; if it's down, `npm run dev` and wait for its ready line) and a real signed-up ordinary student account, open HF-MAT-C-02-01's chapter page and confirm by eye: the sidebar/step order is Video → Løst eksempel → Øv dig (curated, "Spørgsmål 1 af 8") → Forstå hvorfor, with no "Udforsk" or "Guidet øvelse" multi-field step anywhere.

- [ ] **Step 7: Commit**

```bash
git add src/lib/lessons/chapters.ts tests/chapters.test.ts
git commit -m "fix: replace legacy multi-field/redundant guided-practice blocks with the curated sequence in ChapterPlayer

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 3: Native "Vis hvad du kan" waypoint in the step sidebar

**Files:**
- Modify: `src/lib/lessons/content-blocks.ts` (`getDynamicActivityStepBlocks`)
- Modify: `src/components/lessons/LessonStepPath.tsx` (`StepBody` switch, `STEP_ICONS`, `SYNTHETIC_BLOCK_TYPES`)
- Modify: `src/components/lessons/ChapterPlayer.tsx` (`TYPE_LABELS`, `SYNTHETIC_BLOCK_TYPES`)
- Test: `tests/content-blocks.test.ts` (new file if none exists for this module)

**Interfaces:**
- Consumes: `isModeAwareWidget` (`dynamic-lesson-widgets.ts`, already exists) to decide whether a lesson's `generated_practice` family tracks independent mastery at all.
- Produces: a new `ClientLessonContentBlockContent` variant / `blockType: "demonstrate_link"` that Task 2's redirected pages and any future caller of `getDynamicActivityStepBlocks` will also receive.

- [ ] **Step 1: Write the failing test**: for a `catalogueCode` whose `generated_practice` block is real (not preview) and `isModeAwareWidget` is true, `getDynamicActivityStepBlocks` returns a trailing block with `blockType: "demonstrate_link"`; for a preview-only or non-mode-aware lesson, it does not.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsc --noEmit && node --test tests/content-blocks.test.ts`
Expected: FAIL — no such block is produced yet.

- [ ] **Step 3: Implement.** In `getDynamicActivityStepBlocks`, after pushing a non-preview `generated_practice` block, if `isModeAwareWidget(catalogueCode)` also push `{ id: synthWrapperId("demonstrate-link", catalogueCode), blockType: "demonstrate_link", titleDa: "Vis hvad du kan", content: { type: "demonstrate_link", catalogueCode } }` (extend the shared content-block type union with this new `type` as needed). In `LessonStepPath.tsx`: add `demonstrate_link` to `STEP_ICONS` (reuse the `Target`/similar icon already imported by `PracticeSession.tsx`'s own "Vis hvad du kan" button for visual consistency) and to `SYNTHETIC_BLOCK_TYPES`; add a `case "demonstrate_link":` in `StepBody` rendering a small card with the heading and a `Link` to `/lessons/${lessonId}/demonstrate`. In `ChapterPlayer.tsx`: add the same label to `TYPE_LABELS` and the same entry to its own `SYNTHETIC_BLOCK_TYPES`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/content-blocks.test.ts`
Expected: PASS

- [ ] **Step 5: Manually verify** in dev: a mode-aware lesson (e.g. HF-MAT-C-02-01) shows a "Vis hvad du kan" entry in the `Kapitelindhold` sidebar after its practice step, and clicking it reaches the real `/demonstrate` page unchanged.

- [ ] **Step 6: Commit**

```bash
git add src/lib/lessons/content-blocks.ts src/components/lessons/LessonStepPath.tsx src/components/lessons/ChapterPlayer.tsx tests/content-blocks.test.ts
git commit -m "feat: surface Vis hvad du kan as a visible step-path waypoint

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 4: Automatic new-equivalent-problem on an incorrect answer

**Files:**
- Modify: `src/components/lessons/GeneratedNumericExercise.tsx`
- Modify: `src/components/lessons/GeneratedFractionExercise.tsx`
- Test: `tests/generated-numeric-exercise.test.ts`, `tests/generated-fraction-exercise.test.ts` (new, or extend existing component-level tests if any already cover these widgets — check before creating)

**Interfaces:**
- Consumes: the existing `getOrCreateActiveInstance`/`submitGeneratedSingleAnswer` actions and `handleFreshFollowUp`'s existing "fetch a fresh instance of the same family" mechanism — unchanged signatures, reused as-is.
- Produces: nothing new for later tasks; Task 8's e2e spec exercises this behavior through the real UI.

- [ ] **Step 1: Write the failing test** for `GeneratedNumericExercise`: after `submitGeneratedSingleAnswer` resolves with `correct: false`, the component automatically calls `getOrCreateActiveInstance` again (asserted via a test double/mock on the actions module) and the rendered instance id changes, **without** `onGraded` ever being called, and the just-shown `feedback`/`remediation` text remains visible after the new instance loads. Repeat the same test shape for `GeneratedFractionExercise`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsc --noEmit && node --test tests/generated-numeric-exercise.test.ts tests/generated-fraction-exercise.test.ts`
Expected: FAIL — today the widget keeps the same instance and waits for a manual "Prøv en ny, lignende opgave" click.

- [ ] **Step 3: Implement in both widgets.** In `handleCheck`'s `!res.correct` branch (after the existing `setFeedback`/`setRemediation`/`setPreviewWrongAttempts` calls), automatically invoke the same fetch-a-fresh-instance call `handleFreshFollowUp` already makes — but do **not** reuse `handleFreshFollowUp` verbatim, since it clears `feedback`/`remediation`: factor the instance-fetch-and-apply part into a small shared step both the manual follow-up button and this automatic path call, while only the manual button's own handler clears `feedback`/`remediation`/`answerText`. The automatic wrong-answer path clears `answerText`/`previewWrongAttempts` for the new attempt but leaves `feedback`/`remediation` visible. `isComplete` stays `false` throughout (already true today), so `onGraded` is never invoked — confirm this remains the case, do not add any new call to it.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/generated-numeric-exercise.test.ts tests/generated-fraction-exercise.test.ts`
Expected: PASS

- [ ] **Step 5: Run the full existing math/exercise unit suite** (these two widgets are exercised indirectly by other tests) to catch any regression:

Run: `npm test`
Expected: all pass, including the two new files.

- [ ] **Step 6: Commit**

```bash
git add src/components/lessons/GeneratedNumericExercise.tsx src/components/lessons/GeneratedFractionExercise.tsx tests/generated-numeric-exercise.test.ts tests/generated-fraction-exercise.test.ts
git commit -m "fix: automatically serve a fresh equivalent problem after an incorrect answer

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 5: Enforce the 4–11 sequential-problem range for finished curated sequences

**Files:**
- Test: `tests/curated-sequences.test.ts` (new)

**Interfaces:**
- Consumes: `CURATED_SEQUENCES` (`curated-sequences.ts`, already exists) — read-only, no production code changes in this task.

- [ ] **Step 1: Write the failing test**: every entry in `CURATED_SEQUENCES` has `length` between 4 and 11 inclusive, **except** the four catalogue codes the file's own comment already names as deliberate "verification slices" (`HF-MAT-C-05-06`, `HF-MAT-C-17-07`, `HF-MAT-C-19-18`, `HF-MAT-C-11-06`), which are asserted separately to have `length` between 1 and 11 (just: present and non-empty, not held to the 4-minimum).

```ts
const VERIFICATION_SLICE_EXEMPTIONS = new Set(["HF-MAT-C-05-06", "HF-MAT-C-17-07", "HF-MAT-C-19-18", "HF-MAT-C-11-06"]);

test("every finished curated sequence has 4-11 slots", () => {
  for (const [code, sequence] of Object.entries(CURATED_SEQUENCES)) {
    if (VERIFICATION_SLICE_EXEMPTIONS.has(code)) continue;
    assert.ok(sequence.length >= 4 && sequence.length <= 11, `${code} has ${sequence.length} slots`);
  }
});
```

- [ ] **Step 2: Run test to verify it fails or passes for the right reason**

Run: `node --test tests/curated-sequences.test.ts`
Expected: PASS immediately (every current non-exempt entry is already 8 slots) — this step's real purpose is confirming the exemption list matches the file's own documented exceptions exactly, not finding a bug. Read the test output and the file side by side to confirm the four names match exactly before moving on.

- [ ] **Step 3: Commit**

```bash
git add tests/curated-sequences.test.ts
git commit -m "test: enforce the 4-11 sequential-problem range for finished curated sequences

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 6: Release manifest

**Files:**
- Create: `docs/mathhub-master-prompt/RELEASE_MANIFEST.md`

**Interfaces:**
- Consumes: the 6 production-stale family approvals and the chapter-11 e2e-failure evidence already established earlier this session (read from this plan's own governing conversation / the prior `progress.md` ledger at `.superpowers/sdd/2026-12-15-chapter-02-completion/progress.md` — do not re-derive, read what's already recorded there).

- [ ] **Step 1: Write the manifest** covering: (a) the 6 families needing a real production re-approval (familyId, current vs. approved contentHash, why — the lesson-context-hash cause already diagnosed), explicitly marked "not authorized yet — pending user go-ahead"; (b) confirmation that zero DB migrations are required by any work in this plan or the preceding chapter-02-completion work — everything is additive code/config; (c) the activation note: re-approving a family's existing (familyId, generatorVersion) pair in production does **not** by itself make a new redirect, waypoint, or curated-sequence entry live — the code itself (this plan's commits, and chapter-02-completion's) must also be deployed (merged to `main` and running) before a student sees any of it; (d) the chapter-11 e2e failures: which spec(s), which test names, the evidence already gathered this session that they're pre-existing (not caused by this session's changes), and that fixing them is scheduled before the final release milestone, not by this plan.

- [ ] **Step 2: Commit**

```bash
git add docs/mathhub-master-prompt/RELEASE_MANIFEST.md
git commit -m "docs: add coordinated release manifest for pending approvals and migrations

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

---

## Task 7: Milestone verification (full suite, once)

- [ ] **Step 1:** `npx tsc --noEmit`
- [ ] **Step 2:** `npm run lint`
- [ ] **Step 3:** `npm test`
- [ ] **Step 4:** `npm run build`

Expected: all green. Fix forward if not; do not proceed to Task 8 on a red milestone. This is the plan's one full-suite run, per the Global Constraints — do not repeat Tasks 1-6's individual test commands here, only the aggregate commands above.

---

## Task 8: Real-student, real-browser acceptance verification

**Files:**
- Create: `e2e/student-integration-correction-acceptance.spec.ts`

**Interfaces:**
- Consumes: every earlier task's behavior, exercised through the real UI exactly as a student would use it — no mocks, no Exercise Studio/reviewer preview.

- [ ] **Step 1: Write the spec.** Using the isolated e2e harness's existing seeded ordinary-student fixture (reuse whatever this repo's other specs already use to log in as a non-reviewer student — do not invent a new login/seed mechanism), for **both** HF-MAT-C-02-01 and HF-MAT-C-07-01:
  1. Start from a real entry point (`/dashboard` or `/courses`, not a typed-in `/chapters/...` URL) and navigate to the lesson.
  2. Assert the final URL is `/chapters/{chapterId}...` (proves Task 2's redirect fired from real navigation, not just a direct hit).
  3. Assert the `Kapitelindhold` sidebar shows a "Vis hvad du kan" entry (Task 3).
  4. On the lesson's `generated_practice` step, read the current instance's prompt/id, submit a deliberately wrong answer, assert feedback appears, assert the instance changes automatically (Task 4) and the round's displayed "Spørgsmål X af Y" count does **not** advance.
  5. Capture a screenshot at a desktop viewport and at a mobile viewport (reuse whatever widths this repo's other specs already use for its "verify at a mobile width" checks) at the point right after the wrong-answer feedback + fresh instance are both visible.

- [ ] **Step 2: Run it**

Run: `npm run test:e2e:isolated -- e2e/student-integration-correction-acceptance.spec.ts`
Expected: PASS, with 4 screenshot files written to the spec's own output directory.

- [ ] **Step 3: Read each of the 4 screenshots** (the Read tool can open a PNG) to visually confirm the sidebar, the unified step flow, the wrong-answer feedback, and the fresh problem are all genuinely present — do not report this task done from the spec's pass/fail alone.

- [ ] **Step 4: Commit**

```bash
git add e2e/student-integration-correction-acceptance.spec.ts
git commit -m "test: add real-student acceptance spec for the integration correction

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"
```

## Milestone verification (final)

Re-run only what Task 8 could plausibly have affected — it added one e2e spec and touched no production code — so no additional `tsc`/lint/build/`npm test` run is needed beyond Task 7's. Do not re-run the full `test:e2e:isolated` suite; Task 8's own targeted run already exercised the real browser path this plan changed.
