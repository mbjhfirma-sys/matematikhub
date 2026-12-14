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
