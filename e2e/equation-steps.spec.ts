import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser, checkStep } from "./helpers";

// Looked up by catalogue code, not a hardcoded UUID — survives a reseed of
// the curriculum import, which would otherwise change the lesson's id.
async function lessonUrl(catalogueCode: string, subpath = "explore") {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found — run its db:seed/db:import script first.`);
  return `/lessons/${lesson.id}/${subpath}`;
}

test.describe("equation_steps (HF-MAT-C-05-06)", () => {
  test("validates each line independently, with real mathematical feedback, and persists completion", async ({
    page,
  }) => {
    await signUpTestUser(page, "eq-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-05-06"));
    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    await expect(stepButtons.first()).toBeVisible();
    await stepButtons.nth(1).click();
    await expect(page.getByText("3x+7=22")).toBeVisible();

    async function setField(latex: string) {
      await page.locator("math-field").evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), latex);
    }

    // Introducing x² is a structurally different equation (2 roots), not an
    // arithmetic slip — the validator must tell these apart.
    await setField("3x^2=15");
    await checkStep(page);
    await expect(page.getByText("Denne omskrivning er ikke gyldig")).toBeVisible();

    // Well-formed but the wrong root.
    await setField("3x=10");
    await checkStep(page);
    await expect(page.getByText("Der ser ud til at være en regnefejl")).toBeVisible();

    // Correct but not yet isolated.
    await setField("3x=15");
    await checkStep(page);
    await expect(page.getByText("ikke færdigt")).toBeVisible();

    // Solved.
    await setField("x=5");
    await checkStep(page);
    await expect(page.getByText("Tjek altid løsningen")).toBeVisible();
    await expect(page.locator("math-field")).toHaveCount(0);

    await page.reload();
    await expect(stepButtons.first()).toBeVisible();
    const circleHtml = await stepButtons.nth(1).innerHTML();
    expect(circleHtml.toLowerCase()).toContain("check");
  });
});
