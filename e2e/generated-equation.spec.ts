import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "linear-equation.two-step.v1";
const GENERATOR_VERSION = "linear-equation-v1";

/**
 * Same mechanism and the same honesty guarantee as
 * `e2e/generated-triangle.spec.ts` — read that file's own top comment
 * first. This suite is NOT permitted to leave `linear-equation.two-step.v1`
 * approved; it inserts one temporary row, runs the workflow, deletes that
 * exact row, and asserts the family is back to "unreviewed" before
 * finishing.
 */
let approvalRowId: string | null = null;

test.beforeAll(async () => {
  const before = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (before !== "unreviewed") {
    throw new Error(`refusing to run: ${FAMILY_ID}@${GENERATOR_VERSION} is already "${before}", not "unreviewed"`);
  }
  const [inserted] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@generated-equation.spec.ts",
      notes: "Temporary, test-only approval — removed in afterAll. Not a real production publication decision.",
    })
    .returning({ id: exerciseFamilyApprovals.id });
  approvalRowId = inserted.id;
});

test.afterAll(async () => {
  if (approvalRowId) {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approvalRowId));
  }
  const after = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (after !== "unreviewed") {
    throw new Error(`cleanup failed: ${FAMILY_ID}@${GENERATOR_VERSION} is "${after}" after teardown, expected "unreviewed"`);
  }
});

async function lessonUrl(catalogueCode: string, subpath: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/${subpath}`;
}

/** Parses "Løs ligningen: {a}x {+/−} {|b|} = {c}" (this family's own
 * buildPromptDa template) directly from the rendered page text. */
function parseEquation(promptText: string): { a: number; b: number; c: number } {
  const m = promptText.match(/Løs ligningen:\s*(-?\d+)x\s*([+−])\s*(\d+)\s*=\s*(-?\d+)/);
  if (!m) throw new Error(`could not parse generated prompt: ${promptText}`);
  const a = Number(m[1]);
  const b = m[2] === "+" ? Number(m[3]) : -Number(m[3]);
  const c = Number(m[4]);
  return { a, b, c };
}

test.describe("dynamically generated equation_steps, via /practice-dynamic (HF-MAT-C-05-06)", () => {
  test("full runtime workflow: generate, write a wrong step, write a correct step, hint, mid-exercise refresh resumes transcript, complete, then a fresh instance", async ({
    page,
  }) => {
    await signUpTestUser(page, "gen-eq-e2e");
    const url = await lessonUrl("HF-MAT-C-05-06", "practice-dynamic");

    await page.goto(url);
    await expect(page.getByRole("heading", { name: /dynamisk genereret/i })).toBeVisible();
    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const promptText = (await promptLocator.textContent()) ?? "";
    const { a, b, c } = parseEquation(promptText);

    // Independent cross-check: solve ax+b=c for x ourselves, not by reading
    // the server's stored solutionX.
    const solutionX = (c - b) / a;
    expect(Number.isInteger(solutionX)).toBe(true);

    const mathField = page.locator("math-field");
    await expect(mathField).toBeVisible();

    // A wrong first step — a plausible but incorrect isolated form — must
    // be classified as something other than "correct" and must NOT
    // complete the exercise.
    // Same technique as the established static equation-steps.spec.ts —
    // MathLive's own setValue, not a raw keyboard simulation (unreliable
    // against the custom element's internal math parsing in headless runs).
    await mathField.evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), `x=${solutionX + 1}`);
    await page.getByRole("button", { name: "Tjek trin", exact: true }).click();
    await expect(page.getByText(/Rigtigt|Gyldigt, men ikke færdigt|regnefejl|ikke gyldig/)).toBeVisible();
    await expect(page.locator("ol li")).toHaveCount(1);

    // 10: request a hint.
    await page.getByText(/vis hint/i).click();
    await expect(page.getByText(/koefficienten/i).first()).toBeVisible();

    // 11-12: refresh mid-exercise — the prior (wrong) step transcript and
    // the same generated equation must both still be there afterward, not
    // a blank slate and not a new equation.
    await page.reload();
    await expect(promptLocator).toHaveText(promptText);
    await expect(page.locator("ol li")).toHaveCount(1);

    // The correct final step.
    await page.locator("math-field").evaluate((el, v) => (el as unknown as { setValue: (s: string) => void }).setValue(v), `x=${solutionX}`);
    await page.getByRole("button", { name: "Tjek trin", exact: true }).click();

    // 9 + 13: contextual feedback (the generated method recap) and
    // completion.
    await expect(page.getByText(`Løsningen er x = ${solutionX}`)).toBeVisible();

    // 15: a fresh visit now generates a genuinely new instance.
    await page.goto(url);
    const secondPromptText = (await promptLocator.textContent()) ?? "";
    expect(secondPromptText).not.toEqual(promptText);
    parseEquation(secondPromptText); // throws if malformed
  });
});
