import { test, expect, type Page } from "@playwright/test";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, chapters, lessonContentBlocks, users } from "../src/lib/db/schema";
import { exerciseInstances, exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser verification of the learning-integrity corrective pass's
 * chapter-resume fix (findResumePoint in chapters.ts, threaded through
 * page.tsx's initialStepId into ChapterPlayer): reopening a chapter must
 * land on the student's actual first not-yet-completed step, not always
 * the chapter's very first step, and completed-step markers must survive
 * a full page reload.
 *
 * Reuses HF-MAT-C-19-01's "Hvad er statistik?" afsnit (already exercised
 * by statistics-representative-lesson.spec.ts), whose real step order is:
 * "Video" (selected by default; this lesson's video isn't recorded yet —
 * videoUrl is null — so per the release-safety preflight's own fix it
 * never gets watched credit just by being selected), "Løst eksempel"
 * (ungraded worked example, auto-completes once selected), "Forstå
 * hvorfor" (a knowledge_check, completes only once answered correctly),
 * "Udforsk" (an ungraded interactive_explore).
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

test("reopening the chapter resumes past two completed steps, with completion markers intact", async ({ page }) => {
  await signUpTestUser(page, "chapter-resume-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-19-01")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-19-01 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  let container = await openLessonAccordion(page, "Hvad er statistik\\?");

  // Step 1 ("Video") is selected by default on a fresh chapter, but this
  // lesson has no video recorded yet — it must NOT get watched credit
  // just by being open (release-safety preflight §2).
  await expect(page.getByRole("heading", { name: "Video" })).toBeVisible();

  // Step 2 ("Løst eksempel") — also ungraded, auto-completes on selection.
  await container.getByRole("button", { name: /^Løst eksempel/ }).first().click();
  await expect(page.getByText(/\(4 \+ 2 \+ 9 \+ 4 \+ 12 \+ 5 \+ 3\) \/ 7 = 39\/7 ≈ 5,57 minutter/)).toBeVisible();

  // Step 3 ("Forstå hvorfor") — knowledge_check, only completes once
  // answered correctly.
  await container.getByRole("button", { name: /^Forstå hvorfor/ }).first().click();
  await page.getByText("middelværdien er et beregnet gennemsnit", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/Minimum og maximum er derimod altid faktiske observationer/)).toBeVisible();

  await page.reload();
  container = await openLessonAccordion(page, "Hvad er statistik\\?");

  const videoButton = container.getByRole("button", { name: /^Video/ });
  const step1Button = container.getByRole("button", { name: /^Løst eksempel/ });
  const step2Button = container.getByRole("button", { name: /^Forstå hvorfor/ });
  const step3Button = container.getByRole("button", { name: /^Udforsk/ });

  // The two real completed steps kept their checkmark across the reload;
  // "Video" never got one, since it has no real video to watch.
  await expect(videoButton.locator("svg.text-emerald-500")).toHaveCount(0);
  await expect(step1Button.locator("svg.text-emerald-500")).toHaveCount(1);
  await expect(step2Button.locator("svg.text-emerald-500")).toHaveCount(1);

  // Resume landed back on "Video" — still the first not-yet-completed
  // step in reading order — not "Udforsk".
  await expect(videoButton).toHaveClass(/border-brand-600/);
  await expect(step3Button).not.toHaveClass(/border-brand-600/);
});

/**
 * Learning-integrity corrective pass, bug #4: the standalone Udforsk page
 * (`/lessons/[lessonId]/explore`, LessonStepPath — distinct from the
 * ChapterPlayer-driven chapter page above) always reopened at block 0 on
 * reload, never at the student's actual position.
 *
 * Reuses HF-MAT-C-08-02 ("Rentes rente", chapter 8), the smallest lesson
 * with exactly 3 published blocks in reading order: "Video" (no recording
 * yet — videoUrl is null, so, same as every lesson right now, it never
 * gets watched credit and can never become "completed"), "Løst eksempel"
 * (ungraded worked example, completes on advancing past it), "Forstå
 * hvorfor" (a knowledge_check, completes only once answered correctly).
 */
test("the standalone Udforsk page (LessonStepPath) resumes at the first real incomplete block, not block 0", async ({ page }) => {
  await signUpTestUser(page, "lessonsteppath-resume-partial-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-08-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-08-02 not found");

  await page.goto(`/lessons/${lesson.id}/explore`);

  await expect(page.getByRole("heading", { name: "Video" })).toBeVisible();
  await page.getByRole("button", { name: "Næste", exact: true }).click();

  await expect(page.getByText("1000 kr. står til 10 % rente om året.")).toBeVisible();
  await page.getByRole("button", { name: "Næste", exact: true }).click();

  await expect(page.getByText(/200 kr\. vokser til 266,20 kr\./)).toBeVisible();

  await page.reload();

  // Resume must land back on "Forstå hvorfor" — the first block that is
  // neither completed nor a permanently-unavailable video — not "Video".
  await expect(page.getByText(/200 kr\. vokser til 266,20 kr\./)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Video" })).toHaveCount(0);
});

test("the standalone Udforsk page (LessonStepPath) resumes at the last block once every real block is already complete", async ({ page }) => {
  await signUpTestUser(page, "lessonsteppath-resume-full-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-08-02")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-08-02 not found");

  await page.goto(`/lessons/${lesson.id}/explore`);
  await page.getByRole("button", { name: "Næste", exact: true }).click(); // past Video (never completes)
  await page.getByRole("button", { name: "Næste", exact: true }).click(); // past Løst eksempel (now complete)

  await page.getByText("Fordi renten, når den bliver stående, selv begynder at give rente", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/Forskellen, 266,20 − 260 = 6,20 kr/)).toBeVisible();

  // Knowledge_check is a GRADED step type, so its own continue button
  // (rendered only once graded) is always labelled "Næste" regardless of
  // position — "Afslut" only ever appears on the non-graded button branch,
  // which this step never uses.
  await page.getByRole("button", { name: "Næste", exact: true }).click();

  // This lesson has a 4th, synthetic step after the 3 real ones: a
  // registered teaching-mode widget ("Udforsk", TEACHING_MODE_WIDGETS),
  // appended by getDynamicActivityStepBlocks the same way for every
  // lesson that has one. It completes client-side only (never persisted —
  // it has no real lesson_content_blocks row to mark read), so it is also
  // the lesson's structurally last block either way. Match the step's own
  // heading (exact "Udforsk") rather than the page's static h1 ("Udforsk:
  // Rentes rente"), which is outside LessonStepPath and visible on every
  // step regardless of position — asserting on it would pass even if
  // resume were still broken.
  await expect(page.getByRole("heading", { name: "Udforsk", exact: true })).toBeVisible();

  await page.reload();

  // Every real (server-persisted) block is complete — resume must land on
  // the last block (not crash from an exhausted findIndex, and not fall
  // back to block 0), whether or not the synthetic step's own completion
  // itself survived the reload.
  await expect(page.getByRole("heading", { name: "Udforsk", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Video" })).toHaveCount(0);
});

/**
 * Learning-integrity corrective pass, bugs #1+#2: ChapterPlayer's own
 * progress bar excluded every dynamic step from its "X af Y trin"
 * denominator — including a REQUIRED generated_practice step, not just an
 * always-excluded teaching_explore or reviewer-only preview one — and
 * "Kapitel gennemført" showed the moment the SELECTED step allowed
 * advancing past it (true for any ungraded step, anywhere in the
 * chapter), rather than once every required step across the WHOLE
 * chapter was actually done. Clicking straight to the chapter's last step
 * in the sidebar, skipping an earlier required practice step entirely,
 * showed "Kapitel gennemført" right away.
 *
 * No real, unmodified chapter can exercise this today: every published
 * lesson's own first block is an unrecorded video (confirmed earlier in
 * this same corrective pass — see the LessonStepPath resume fix above),
 * `isRequiredStep` counts a video block as required same as any other,
 * and that video can never be marked done — so "every required step
 * done" is mathematically unreachable with real, unmodified content
 * anywhere in the curriculum right now, in any chapter. This spec builds
 * a small, fully isolated, temporary chapter instead, following the same
 * "temporary, test-only, removed in afterAll" discipline
 * chapter11-pilot-session.spec.ts already established for family
 * approvals (the isolated e2e branch starts with none — confirmed there
 * too):
 *
 *   A = the real lesson HF-MAT-C-12-01 ("Hvad er en logaritme?"), moved
 *       into the temporary chapter for this spec's duration (its real
 *       chapterId is restored in afterAll) with its own video block
 *       temporarily unpublished (also restored) — not referenced by any
 *       other e2e spec, so neither change collides with another file's
 *       own assumptions about it. Its only step for the test's duration
 *       is a REQUIRED generated_practice step, once its family
 *       (logarithm.evaluate.v1) is temporarily approved — same discipline
 *       as the family-approval fixture.
 *   Z = a brand-new temporary lesson, in the same temporary chapter,
 *       sorting after A by catalogueCode. No DYNAMIC_LESSON_WIDGETS entry
 *       of its own (nothing dynamic gets appended after it), one real,
 *       ungraded, trivially-completable block (worked_example) — the
 *       chapter's structurally LAST step.
 *
 * Required steps across the whole chapter: A's practice step (1) + Z's
 * worked_example (1) = 2 — matching the directive's own "X af Y trin"
 * illustration. Jumping straight to Z (skipping A's practice step) must
 * NOT show "Kapitel gennemført", even though Z's own step is trivially
 * advanceable; only actually reaching the practice step's target unlocks
 * it.
 */
test.describe("ChapterPlayer counts a required practice step and gates chapter completion on it", () => {
  const FAMILY_ID = "logarithm.evaluate.v1";
  const GENERATOR_VERSION = "logarithm-evaluate-v1";
  const A_CODE = "HF-MAT-C-12-01";
  const Z_CODE = "ZZZ-E2E-TASK3-FIXTURE-Z";

  let approvalRowId: string | null = null;
  let tempChapterId: string | null = null;
  let zLessonId: string | null = null;
  let aLessonId: string | null = null;
  let aOriginalChapterId: string | null = null;
  let aVideoBlockId: string | null = null;

  test.beforeAll(async () => {
    const before = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
    if (before !== "unreviewed") {
      throw new Error(`refusing to run: ${FAMILY_ID}@${GENERATOR_VERSION} is already "${before}", not "unreviewed"`);
    }

    const [a] = await db.select().from(lessons).where(eq(lessons.catalogueCode, A_CODE)).limit(1);
    if (!a) throw new Error(`${A_CODE} not found`);
    aLessonId = a.id;
    aOriginalChapterId = a.chapterId;

    const [aVideoBlock] = await db
      .select()
      .from(lessonContentBlocks)
      .where(and(eq(lessonContentBlocks.lessonId, a.id), eq(lessonContentBlocks.blockType, "video")))
      .limit(1);
    if (!aVideoBlock) throw new Error(`${A_CODE} has no video block to temporarily unpublish`);
    aVideoBlockId = aVideoBlock.id;

    const [chapter] = await db
      .insert(chapters)
      .values({ category: a.category, titleDa: "E2E Task-3 Fixture Chapter (temporary)" })
      .returning({ id: chapters.id });
    tempChapterId = chapter.id;

    const [z] = await db
      .insert(lessons)
      .values({
        catalogueCode: Z_CODE,
        titleDa: "E2E Task-3 Fixture Lesson Z (temporary)",
        objectiveDa: "Temporary, test-only fixture — removed in afterAll.",
        category: a.category,
        activityKey: a.activityKey,
        status: "published",
        chapterId: tempChapterId,
      })
      .returning({ id: lessons.id });
    zLessonId = z.id;

    await db.insert(lessonContentBlocks).values({
      lessonId: zLessonId,
      blockType: "worked_example",
      titleDa: "Sidste trin (fixture)",
      content: { type: "worked_example", problemDa: "Fixture-opgave.", bodyDa: "Fixture-løsning." },
      sortOrder: 0,
      publicationStatus: "published",
    });

    await db
      .update(lessonContentBlocks)
      .set({ publicationStatus: "unpublished" })
      .where(eq(lessonContentBlocks.id, aVideoBlockId));
    await db.update(lessons).set({ chapterId: tempChapterId }).where(eq(lessons.id, a.id));

    const [inserted] = await db
      .insert(exerciseFamilyApprovals)
      .values({
        familyId: FAMILY_ID,
        generatorVersion: GENERATOR_VERSION,
        decision: "approved",
        reviewer: "e2e-test-temporary@chapter-resume.spec.ts",
        notes: "Temporary, test-only approval — removed in afterAll. Not a real production publication decision.",
      })
      .returning({ id: exerciseFamilyApprovals.id });
    approvalRowId = inserted.id;
  });

  test.afterAll(async () => {
    if (approvalRowId) {
      await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approvalRowId));
      const after = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
      if (after !== "unreviewed") {
        throw new Error(`cleanup left ${FAMILY_ID}@${GENERATOR_VERSION} as "${after}", not "unreviewed"`);
      }
    }
    if (aLessonId && aOriginalChapterId !== null) {
      await db.update(lessons).set({ chapterId: aOriginalChapterId }).where(eq(lessons.id, aLessonId));
    }
    if (aVideoBlockId) {
      await db.update(lessonContentBlocks).set({ publicationStatus: "published" }).where(eq(lessonContentBlocks.id, aVideoBlockId));
    }
    if (zLessonId) await db.delete(lessons).where(eq(lessons.id, zLessonId));
    if (tempChapterId) await db.delete(chapters).where(eq(chapters.id, tempChapterId));
  });

  async function getActiveAnswer(userId: string, lessonId: string): Promise<number> {
    const [row] = await db
      .select()
      .from(exerciseInstances)
      .where(
        and(
          eq(exerciseInstances.userId, userId),
          eq(exerciseInstances.lessonId, lessonId),
          eq(exerciseInstances.mode, "practise"),
          eq(exerciseInstances.isComplete, false),
        ),
      )
      .orderBy(desc(exerciseInstances.createdAt))
      .limit(1);
    if (!row) throw new Error(`no active practise instance for lesson ${lessonId}`);
    return (row.answerKey as { expected: number }).expected;
  }

  async function answerCurrentQuestionCorrectly(page: Page, userId: string, lessonId: string) {
    const input = page.getByPlaceholder("Dit svar");
    await input.waitFor();
    const expected = await getActiveAnswer(userId, lessonId);
    await input.fill(String(expected).replace(".", ","));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
  }

  test("clicking straight to the last step does not unlock chapter completion until the required practice step reaches its target", async ({
    page,
  }) => {
    if (!aLessonId || !tempChapterId) throw new Error("fixture setup did not run");

    const email = await signUpTestUser(page, "chapterplayer-required-practice-e2e");
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

    await page.goto(`/chapters/${tempChapterId}`);

    // The required practice step counts in the denominator from the very
    // first load — the old bug excluded it entirely, which would have
    // shown "0 af 1 trin" here instead.
    await expect(page.getByText("0 af 2 trin")).toBeVisible();

    // Jump straight to Z's own (only, structurally last) step, skipping
    // A's required practice step entirely.
    const zHeader = page.getByRole("button", { name: /E2E Task-3 Fixture Lesson Z/ });
    if ((await zHeader.getAttribute("aria-expanded")) !== "true") await zHeader.click();
    const zStepButton = page.getByRole("button", { name: /^Sidste trin/ }).first();
    await zStepButton.click();
    await expect(page.getByText("Fixture-opgave.")).toBeVisible();

    // Selecting an ungraded step marks it done via a `markStepRead` server
    // round-trip in a `useEffect` (ChapterPlayer.tsx) — content rendering
    // is synchronous, but the completion itself is not. Wait for the
    // sidebar's own checkmark before navigating away: moving to A too
    // soon would cancel Z's still-pending completion (the effect's own
    // stale-update guard — correct behavior, not a bug to work around any
    // other way), and the next assertion needs Z genuinely marked done.
    await expect(zStepButton.locator("svg.text-emerald-500")).toHaveCount(1);

    // Z's own step is ungraded, so selecting it is trivially "advanceable"
    // — the old bug showed "Kapitel gennemført" right here, since it only
    // ever checked the SELECTED step, never whether every required step
    // across the chapter was done.
    await expect(page.getByText("Kapitel gennemført")).not.toBeVisible();

    // Now actually do the required practice step: select it and answer
    // until the round reaches its (default, 8-question) target.
    const aHeader = page.getByRole("button", { name: /Hvad er en logaritme\?/ });
    if ((await aHeader.getAttribute("aria-expanded")) !== "true") await aHeader.click();
    await page.getByRole("button", { name: /^Øv dig/ }).first().click();

    for (let i = 0; i < 8; i++) {
      await answerCurrentQuestionCorrectly(page, user.id, aLessonId);
      if (i < 7) await page.getByRole("button", { name: "Næste opgave" }).click();
    }

    await expect(page.getByText("2 af 2 trin")).toBeVisible();

    // "Kapitel gennemført" replaces the "Næste" button at the bottom of
    // whichever step is currently SELECTED, once that step is the
    // chapter's last one — it is not a standalone, always-visible banner.
    // Still on A's own practice step here (never left it during the
    // loop above), so "Næste" is what shows right now; jump to Z again,
    // directly via the sidebar, to see the badge: this time the required
    // step really is done, so (unlike the first jump) it must appear.
    await zStepButton.click();
    await expect(page.getByText("Kapitel gennemført")).toBeVisible();
  });
});
