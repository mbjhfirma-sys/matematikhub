import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "triangle-task.sin.right-triangle.v1";
const GENERATOR_VERSION = "triangle-task-v1";

/**
 * Verifies the full runtime dynamic-generation workflow end-to-end through
 * the real, live `/practice-dynamic` route — not a dev script, not a direct
 * function call. This is the outstanding verification the disconnected
 * browser tool left incomplete (see MATHHUB_QA_REPORT.md's fifth addendum).
 *
 * The real `triangle-task.sin.right-triangle.v1` family is, and must
 * remain, unreviewed in production — this suite is NOT permitted to leave
 * it approved. It inserts one clearly-marked, temporary approval row
 * (reviewer: "e2e-test-temporary..."), runs the full workflow while it
 * exists, then deletes that exact row in `afterAll` (by its own returned
 * id, never a blanket delete) and asserts the family is back to
 * "unreviewed" before the suite finishes. This is test fixture setup/
 * teardown, not a production publication decision — the row never
 * outlives this test run, and its removal is itself asserted, not assumed.
 */
let approvalRowId: string | null = null;

test.beforeAll(async () => {
  const before = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (before !== "unreviewed") {
    throw new Error(
      `refusing to run: ${FAMILY_ID}@${GENERATOR_VERSION} is already "${before}", not "unreviewed" — ` +
        "this suite must only ever observe its OWN temporary approval, never assume one already exists.",
    );
  }
  const [inserted] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@generated-triangle.spec.ts",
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

/** Parses "Siden c = 10 cm" / "Siden a = 10 cm" out of the generated
 * promptDa (describeScenarioDa's own template) — reads the SAME text a
 * real student reads, rather than peeking at the server's stored params,
 * so the independently-recomputed expected answer below is a genuine
 * cross-check of the student-visible surface, not of the database. */
function parseKnown(promptText: string): { angle: number; knownLetter: "a" | "c"; knownValue: number; unknownLetter: "a" | "c" } {
  const angleMatch = promptText.match(/Vinkel A = (\d+)°/);
  const sideMatch = promptText.match(/Siden ([ac]) = (\d+) cm/);
  if (!angleMatch || !sideMatch) throw new Error(`could not parse generated prompt: ${promptText}`);
  const knownLetter = sideMatch[1] as "a" | "c";
  return {
    angle: Number(angleMatch[1]),
    knownLetter,
    knownValue: Number(sideMatch[2]),
    unknownLetter: knownLetter === "a" ? "c" : "a",
  };
}

test.describe("dynamically generated triangle_task, via /practice-dynamic (HF-MAT-C-17-07)", () => {
  test("full runtime workflow: generate, interact, hint, mid-exercise refresh resumes the SAME instance, complete, then a fresh instance with different parameters", async ({
    page,
  }) => {
    await signUpTestUser(page, "gen-tri-e2e");
    const url = await lessonUrl("HF-MAT-C-17-07", "practice-dynamic");

    // 1-6: open the lesson, load context, select the (temporarily approved)
    // family, generate at runtime, validate, render.
    await page.goto(url);
    await expect(page.getByRole("heading", { name: /dynamisk genereret/i })).toBeVisible();
    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const promptText = (await promptLocator.textContent()) ?? "";
    const parsed = parseKnown(promptText);

    // The JSXGraph board actually rendered (not a GeoGebra iframe, not a
    // blank gap) — role="img" aria-label is MathBoard's own.
    await expect(page.locator('[role="img"][aria-label*="retvinklet trekant" i]')).toBeVisible();

    // 7: perform the required mathematical interaction — identify which
    // side is unknown. The unknown side is always "a" (opposite) or "c"
    // (hypotenuse) for this sin-only family, never "b" (adjacent).
    const identifyAnswer = parsed.unknownLetter === "a" ? "den modstående katete" : "hypotenusen";
    await page.getByRole("button", { name: identifyAnswer, exact: true }).click();
    await expect(page.getByText(new RegExp(`Side ${parsed.unknownLetter} er`))).toBeVisible();

    // 10: request a hint before continuing — this family authors two
    // genuinely distinct hint tiers (role-identification, then the
    // sin-relationship itself); both must become reachable, in order, and
    // both must stay visible together once revealed (progressive reveal,
    // not a single hint or a show/hide toggle).
    await expect(page.getByText(/ukendte side rører ved vinkel/i)).not.toBeVisible();
    await page.getByRole("button", { name: /vis hint \(1\/2\)/i }).click();
    await expect(page.getByText(/ukendte side rører ved vinkel/i)).toBeVisible();
    await expect(page.getByText(/bruger kun sinus/i)).not.toBeVisible();
    await page.getByRole("button", { name: /vis endnu et hint \(2\/2\)/i }).click();
    await expect(page.getByText(/bruger kun sinus/i)).toBeVisible();
    await expect(page.getByText(/ukendte side rører ved vinkel/i)).toBeVisible(); // first hint stays shown, not replaced
    await expect(page.getByRole("button", { name: /vis.*hint/i })).toHaveCount(0); // no more tiers left to reveal

    // 11-12: refresh the browser MID-exercise (relationship stage, not yet
    // complete) and confirm the exact same instance (same prompt, same
    // numbers) and the same stage resume — not a fresh "identify" restart
    // and not a brand-new generated triangle.
    await page.reload();
    await expect(promptLocator).toHaveText(promptText);
    await expect(page.getByText("Du kender side")).toBeVisible(); // relationship-stage prompt text, proves stage resumed

    // 8: continue — select sinus (always correct for this family).
    await page.getByRole("button", { name: "sinus", exact: true }).click();
    await expect(page.getByText("Du bruger sinus.")).toBeVisible();

    // Independent cross-check: recompute the expected answer from the
    // parsed, student-visible prompt text using raw trigonometry — not by
    // reading the server's stored answer key.
    const theta = (parsed.angle * Math.PI) / 180;
    const expected =
      parsed.knownLetter === "c" ? parsed.knownValue * Math.sin(theta) : parsed.knownValue / Math.sin(theta);
    const expectedRounded = Math.round(expected * 10) / 10;

    await page.getByPlaceholder(`${parsed.unknownLetter} = ?`).fill(String(expectedRounded));
    await page.getByRole("button", { name: "Tjek", exact: true }).click();

    // 9 + 13: contextual feedback (the generated worked explanation,
    // including the new natural-language framing) and completion.
    await expect(page.getByText(/Derfor bruger vi sinus/)).toBeVisible();
    // Danish decimal comma, not JS's own dot — see the matching note in
    // generated-practice-in-lesson-flow.spec.ts.
    await expect(page.getByText(`= ${String(expectedRounded).replace(".", ",")} cm.`)).toBeVisible();

    // 15: visiting again now generates a genuinely NEW instance (the
    // previous one is complete) — different parameters, not the same
    // triangle repeated.
    await page.goto(url);
    const secondPromptText = (await promptLocator.textContent()) ?? "";
    expect(secondPromptText).not.toEqual(promptText);
    parseKnown(secondPromptText); // throws if it isn't a validly-formed generated instance
  });
});
