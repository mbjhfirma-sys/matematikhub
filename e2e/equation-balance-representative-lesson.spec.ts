import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser verification of HF-MAT-C-05-03 as the fifth representative
 * lesson (equations) for the "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND
 * CONTENT QUALITY OVERHAUL" directive's "fix the generic structured_task
 * architecture" priority — same discipline as the four earlier specs.
 * Asymmetric like HF-MAT-C-04-03's: the teaching activity
 * (`equation-balance.preserve-equality.v1`) IS registered, so "Udforsk"
 * was safely replaced; but the lesson context's own named family,
 * `linear-equation.balance-principle.v1`, is NOT REGISTERED at all, so
 * "Guidet øvelse" and the 6 "Selvstændig opgave" blocks are left
 * unchanged — confirmed still present, not silently removed without a
 * real replacement. No approval bypass needed: this lesson's fix never
 * touches a dynamic family at all.
 */

// Only click when not already expanded — see the other representative-
// lesson specs' own comment on this.
async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

test("HF-MAT-C-05-03 via the real Mine kurser chapter journey: worked example (incl. the forgot-the-other-side counter-example), reasoning check, real exploration, and the still-present guided/independent blocks (no dynamic family registered yet)", async ({ page }) => {
  await signUpTestUser(page, "equation-balance-rep-e2e");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-05-03")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-05-03 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Ligningsregler og balanceprincippet");

  // --- Worked example: a real, passive demonstration, including the
  // manuscript's own "forgot the other side" counter-example and the
  // "why not zero" point — neither ever covered by the structured_task.
  await selectStep(container, "Løst eksempel");
  await expect(page.getByText(/3x \+ 2 = 14 → træk 2 fra begge sider: 3x = 12/)).toBeVisible();
  await expect(page.getByText(/giver det at trække 6 fra KUN venstre side fejlagtigt x = 7/)).toBeVisible();
  await expect(page.getByText(/ganger man begge sider med 0, bliver ligningen til 0 = 0/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Tjek svar" })).toHaveCount(0);

  // --- Reasoning check: the exact "forgot the other side" scenario the
  // real teaching activity below also demonstrates interactively.
  await selectStep(container, "Forstå hvorfor");
  await expect(page.getByText(/Du løser 2x \+ 6 = 14 ved kun at trække 6 fra venstre side/)).toBeVisible();
  await page.getByText("x = 7 er forkert", { exact: false }).click();
  await page.getByRole("button", { name: "Tjek svar" }).click();
  await expect(page.getByText(/2 · 7 \+ 6 = 20, ikke 14/)).toBeVisible();

  // --- Real interactive exploration (synthesized teaching_explore step,
  // replacing the old generic "Udforsk") — confirms the real, interactive
  // balance explorer and its own broken-balance demonstration.
  await selectStep(container, "Udforsk");
  const equationDisplay = page.locator("p.font-mono.text-2xl");
  await expect(equationDisplay).toHaveText("3x + 2 = 14");
  await page.getByRole("button", { name: "Træk 2 fra begge sider" }).click();
  await expect(equationDisplay).toHaveText("3x = 12");
  await page.getByRole("button", { name: /hvad sker der, hvis vi glemmer den anden side/i }).click();
  const brokenDemoBox = page.locator("div.bg-amber-50");
  await expect(brokenDemoBox).toContainText("x = 7");
  await expect(brokenDemoBox).toContainText("20, ikke 14");

  // --- Honest gap: "Guidet øvelse" and all 6 "Selvstændig opgave" blocks
  // still exist as structured_task — no dynamic family is registered for
  // this lesson yet, so there is nothing to replace them with, and they
  // were deliberately left in place rather than deleted without a
  // working substitute.
  await expect(container.getByRole("button", { name: "Guidet øvelse" })).toBeVisible();
  await expect(container.getByText(/^Selvstændig opgave \d+$/)).toHaveCount(6);
});
