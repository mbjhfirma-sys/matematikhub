import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Student-experience integration correction, Task 2 — the legacy
 * per-lesson hub/explore/practise pages were real navigation targets
 * (dashboard, progress, practice, exam-center, mine-fejl, notes,
 * opgaveløser all linked straight to them) that never reached the
 * unified ChapterPlayer, so most students never saw the single
 * continuous Video → Løst eksempel → Udforsk → Forstå hvorfor → Vis
 * hvad du kan flow at all. Proves each of the three routes now redirects
 * into `/chapters/[chapterId]` instead, landing on the right lesson.
 * `/demonstrate` is deliberately excluded — it stays its own
 * independently-tracked assessment page by design.
 */
async function lessonAndChapterId(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  if (!lesson.chapterId) throw new Error(`${catalogueCode} has no chapterId`);
  return { lessonId: lesson.id, chapterId: lesson.chapterId };
}

for (const route of ["", "/explore", "/practise"]) {
  test(`/lessons/[id]${route} redirects into the unified chapter player`, async ({ page }) => {
    const { lessonId, chapterId } = await lessonAndChapterId("HF-MAT-C-02-01");
    await signUpTestUser(page, `legacy-redirect-e2e-${route.replace("/", "") || "hub"}`);

    await page.goto(`/lessons/${lessonId}${route}`);
    await page.waitForURL(new RegExp(`/chapters/${chapterId}\\?lesson=${lessonId}`));

    await expect(page.getByText("Kapitelindhold")).toBeVisible();
  });
}

test("/lessons/[id]/demonstrate is NOT redirected — stays its own page", async ({ page }) => {
  const { lessonId } = await lessonAndChapterId("HF-MAT-C-02-01");
  await signUpTestUser(page, "legacy-redirect-e2e-demonstrate");

  await page.goto(`/lessons/${lessonId}/demonstrate`);
  await expect(page).toHaveURL(new RegExp(`/lessons/${lessonId}/demonstrate`));
  await expect(page.getByText("Kapitelindhold")).not.toBeVisible();
});
