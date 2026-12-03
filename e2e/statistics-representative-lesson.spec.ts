import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser verification of HF-MAT-C-19-01 as the tenth and final
 * representative lesson (statistics and probability) for the
 * "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND CONTENT QUALITY OVERHAUL"
 * directive's "fix the generic structured_task architecture" priority —
 * completing all ten domains Priority B's own list named. A fourth
 * distinct starting shape: no `ExerciseLessonContext` exists for this
 * lesson at all, so there is no teaching activity or exercise family to
 * reuse or replace anything with. "Udforsk" is the same "mislabeled, not
 * actually exploratory" case found for HF-MAT-C-04-03's algebra lesson —
 * deliberately left untouched for the same reason (confirmed still
 * present, not silently removed or renamed without real exploration
 * behind it).
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-19-01 via the real Mine kurser chapter journey: worked example (incl. mean-is-not-necessarily-an-observation), reasoning check, and the still-present generic Udforsk/guided/independent blocks (no lesson context or family exist yet)", async ({ page }) => {
  await signUpTestUser(page, "statistics-rep-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-19-01")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-19-01 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Hvad er statistik\\?");

  // --- Worked example: a real, passive demonstration built from the
  // exact dataset already stored in this lesson, explaining the point
  // the structured_task version never stated explicitly.
  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/\(4 \+ 2 \+ 9 \+ 4 \+ 12 \+ 5 \+ 3\) \/ 7 = 39\/7 ≈ 5,57 minutter/)).toBeVisible();
  await expect(page.getByText(/middelværdien er et BEREGNET sammendrag af hele datasættet/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  // --- Reasoning check: the same point, as a question.
  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Middelværdien af et datasæt er 5,57/)).toBeVisible();
  await page.getByText("middelværdien er et beregnet gennemsnit", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/Minimum og maximum er derimod altid faktiske observationer/)).toBeVisible();

  // --- Honest gap: "Udforsk", "Guidet øvelse" and all 6 "Selvstændig
  // opgave" blocks still exist as structured_task — no lesson context or
  // exercise family is registered for this lesson at all, so there is
  // nothing to replace any of them with.
  await expect(container.getByRole("button", { name: /^Udforsk/ })).toBeVisible();
  await expect(container.getByRole("button", { name: "Guidet øvelse" })).toBeVisible();
  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(6);
});
