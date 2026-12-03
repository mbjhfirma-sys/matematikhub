import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser verification of HF-MAT-C-09-01 as the eighth
 * representative lesson (functions and graphs) for the "PLATFORM-WIDE
 * EDUCATIONAL EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix
 * the generic structured_task architecture" priority. Same asymmetric
 * shape as HF-MAT-C-05-03: the teaching activity
 * (`function-machine.explore.v1`) is registered and wired, but NO
 * exercise family exists for this specific lesson (confirmed directly —
 * the chapter's real families all support later lessons). "Udforsk" is
 * deleted (safe regardless of family state); "Guidet øvelse" and the 6
 * "Selvstændig opgave" blocks are left unchanged, confirmed still
 * present, not silently removed without a real replacement.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-09-01 via the real Mine kurser chapter journey: worked example (incl. the same-output-different-input distinction), reasoning check, real exploration, and the still-present guided/independent blocks (no exercise family registered yet)", async ({ page }) => {
  await signUpTestUser(page, "function-machine-rep-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-09-01")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-09-01 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Hvad er en funktion\\?");

  // --- Worked example: a real, passive demonstration of the lesson's
  // central distinction — same output from different input is fine;
  // different output from the same input is not a function.
  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/input 2 giver output 4 \(2 · 2 = 4\), og input −2 giver OGSÅ output 4/)).toBeVisible();
  await expect(page.getByText(/pil-diagram, hvor input 3 har pile til BÅDE 6 og 8, er IKKE en funktion/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  // --- Reasoning check: the same distinction, now as a question.
  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Input 5 og input −5 giver begge output 25/)).toBeVisible();
  await page.getByText("en funktion må godt give samme output til forskellige input", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/SAMME input giver to forskellige output/)).toBeVisible();

  // --- Real interactive exploration (synthesized teaching_explore step).
  await selectStep(container, "Udforsk");
  await expect(page.getByText(/Prøv selv: ændre maskinens regel og input/)).toBeVisible();

  // --- Honest gap: "Guidet øvelse" and all 6 "Selvstændig opgave"
  // blocks still exist as structured_task — no exercise family is
  // registered for this lesson, so there is nothing to replace them
  // with.
  await expect(container.getByRole("button", { name: "Guidet øvelse" })).toBeVisible();
  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(6);
});
