import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser verification of HF-MAT-C-17-07 as the ninth representative
 * lesson (geometry and trigonometry) for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority. A third kind of starting
 * point: this lesson was never imported through the generic package
 * pipeline at all — it is hand-authored using the dedicated
 * `triangle_task` content kind (its own real diagram/validation, not the
 * generic `structured_task` this effort has been fixing elsewhere), and
 * had zero worked-example and zero reasoning steps. This fix is purely
 * additive — nothing deleted, nothing converted.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-17-07 via the real Mine kurser chapter journey: new worked example and reasoning check targeting the same-angle-different-size invariant, alongside the pre-existing hand-authored triangle_task steps", async ({ page }) => {
  await signUpTestUser(page, "triangle-task-rep-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-17-07")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-17-07 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Sinus i en retvinklet trekant");

  // --- New worked example: a real, passive demonstration of the
  // lesson's own central invariant (same angle, different triangle size,
  // same sine ratio) — a step this lesson had none of before.
  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/sin\(30°\) = a \/ 10/)).toBeVisible();
  await expect(page.getByText(/Forholdet a\/c = sin\(30°\) = 0,5 er det SAMME i begge trekanter/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  // --- New reasoning check: the same invariant, as a question.
  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/den ene er dobbelt så stor som den anden/)).toBeVisible();
  await page.getByText("sinusværdien afhænger kun af vinklen", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/forholdet mellem dem forbliver uændret/)).toBeVisible();

  // --- The pre-existing, hand-authored triangle_task steps are still
  // reachable — confirms the additive change didn't disturb them.
  await expect(container.getByRole("button", { name: /Udforsk: find siden a med sinus/ })).toBeVisible();
  await expect(container.getByRole("button", { name: /Prøv selv: en større hypotenuse/ })).toBeVisible();
});
