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

test.describe("triangle_task (HF-MAT-C-17-07)", () => {
  test("three-stage flow: identify role, pick relationship, calculate — each independently wrong-then-right", async ({
    page,
  }) => {
    await signUpTestUser(page, "tri-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-17-07"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    await expect(stepButtons.first()).toBeVisible();
    await stepButtons.nth(1).click();

    // The scenario sentence is generated from the same givens the grader
    // uses (describeScenarioDa) — assert the actual numbers from the
    // lesson's own manuscript appear, not placeholder/mismatched ones.
    await expect(page.getByText("Vinkel A = 30°")).toBeVisible();
    await expect(page.getByText("Siden c = 10 cm")).toBeVisible();

    // Step 1 — identify the unknown side's role. Wrong answer first.
    await page.getByRole("button", { name: "hypotenusen", exact: true }).click();
    await expect(page.getByText("Ikke den rolle")).toBeVisible();
    await page.getByRole("button", { name: "den modstående katete", exact: true }).click();
    await expect(page.getByText("Side a er den modstående katete.")).toBeVisible();

    // Step 2 — pick the trig relationship. Wrong answer first. ("sinus" is
    // a substring of "cosinus", so exact matching is required here.)
    await page.getByRole("button", { name: "cosinus", exact: true }).click();
    await expect(page.getByText("Den relation forbinder ikke")).toBeVisible();
    await page.getByRole("button", { name: "sinus", exact: true }).click();
    await expect(page.getByText("Du bruger sinus.")).toBeVisible();

    // Step 3 — calculate. Wrong answer first (the adjacent leg's value,
    // a plausible slip), then the manuscript's own correct answer.
    await page.getByPlaceholder("a = ?").fill("8.7");
    await page.getByRole("button", { name: "Tjek", exact: true }).click();
    await expect(page.getByText("Det er ikke den rigtige længde")).toBeVisible();

    await page.getByPlaceholder("a = ?").fill("5");
    await page.getByRole("button", { name: "Tjek", exact: true }).click();
    await expect(page.getByText("sinus(A) = a/c")).toBeVisible();
    await expect(page.getByText("= 5 cm.")).toBeVisible();

    // Persists across reload.
    await page.reload();
    await expect(stepButtons.first()).toBeVisible();
    const circleHtml = await stepButtons.nth(1).innerHTML();
    expect(circleHtml.toLowerCase()).toContain("check");
  });
});
