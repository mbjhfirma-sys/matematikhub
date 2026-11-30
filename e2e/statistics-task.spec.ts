import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

async function lessonUrl(catalogueCode: string, subpath = "explore") {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found — run its db:seed/db:import script first.`);
  return `/lessons/${lesson.id}/${subpath}`;
}

test.describe("statistics_task (HF-MAT-C-19-11)", () => {
  test("median -> Q1 -> Q3, each independently wrong-then-right, using the HF C quartile method", async ({ page }) => {
    await signUpTestUser(page, "stat-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-19-11"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    await expect(stepButtons.first()).toBeVisible();
    await stepButtons.nth(1).click();

    // The dataset text is generated straight from content.dataset — assert
    // the lesson's own 9-observation example appears, not a mismatched one.
    await expect(page.getByText("Datasæt: 2, 4, 6, 8, 10, 12, 14, 16, 18")).toBeVisible();

    const input = page.getByPlaceholder("?");
    const checkButton = page.getByRole("button", { name: "Tjek", exact: true });

    // Median — wrong, then right.
    await input.fill("9");
    await checkButton.click();
    await expect(page.getByText("Ikke korrekt endnu")).toBeVisible();
    await input.fill("10");
    await checkButton.click();
    await expect(page.getByText("medianen er 10.")).toBeVisible();

    // Q1 — a wrong value that would result from NOT excluding the centre
    // observation (a real, plausible mistake), then the correct one.
    await input.fill("6");
    await checkButton.click();
    await expect(page.getByText("Ikke korrekt endnu")).toBeVisible();
    await input.fill("5");
    await checkButton.click();
    await expect(page.getByText("nedre kvartil (Q1) er 5.")).toBeVisible();

    // Q3 — wrong, then right. Correct answer completes the exercise.
    await input.fill("16");
    await checkButton.click();
    await expect(page.getByText("Ikke korrekt endnu")).toBeVisible();
    await input.fill("15");
    await checkButton.click();
    await expect(page.getByText("Øverste halvdel: 12, 14, 16, 18")).toBeVisible();
    await expect(page.getByText("Q3 = medianen af denne halvdel = 15.")).toBeVisible();

    await page.reload();
    await expect(stepButtons.first()).toBeVisible();
    const circleHtml = await stepButtons.nth(1).innerHTML();
    expect(circleHtml.toLowerCase()).toContain("check");
  });
});
