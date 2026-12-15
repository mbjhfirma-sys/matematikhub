import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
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
