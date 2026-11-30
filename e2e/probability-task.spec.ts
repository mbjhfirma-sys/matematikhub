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

test.describe("probability_task (HF-MAT-C-22-10)", () => {
  test("simulation reveals, then frequency and theoretical probability, each wrong-then-right", async ({ page }) => {
    test.setTimeout(45000);
    await signUpTestUser(page, "prob-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-22-10"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    await expect(stepButtons.first()).toBeVisible();
    await stepButtons.nth(1).click();

    await expect(page.getByRole("button", { name: /Start simulation/ })).toBeVisible();
    await page.getByRole("button", { name: /Vis alle med det samme/ }).click();

    // 6 of the 10 fixed trials are "T" (plat) — the running tally should
    // reflect exactly that, matching the lesson's own 6/10 example.
    await expect(page.getByText("plat indtil nu: 6 / 10 (60%)")).toBeVisible();

    const input = page.getByPlaceholder("?");
    const checkButton = page.getByRole("button", { name: "Tjek", exact: true });

    // Frequency — wrong (the theoretical value, a plausible confusion),
    // then right.
    await input.fill("0.5");
    await checkButton.click();
    await expect(page.getByText("Ikke korrekt endnu")).toBeVisible();
    await input.fill("0.6");
    await checkButton.click();
    await expect(page.getByText("den observerede (frekventielle) sandsynlighed er 0.6.")).toBeVisible();

    // Theoretical — wrong (the observed value), then right. Completes the exercise.
    await input.fill("0.6");
    await checkButton.click();
    await expect(page.getByText("Ikke korrekt endnu")).toBeVisible();
    await input.fill("0.5");
    await checkButton.click();
    await expect(page.getByText("Den teoretiske sandsynlighed følger af modellen")).toBeVisible();

    await page.reload();
    await expect(stepButtons.first()).toBeVisible();
    const circleHtml = await stepButtons.nth(1).innerHTML();
    expect(circleHtml.toLowerCase()).toContain("check");
  });
});
