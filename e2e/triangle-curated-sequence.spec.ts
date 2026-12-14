import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * UNIFIED LEARNING EXPERIENCE directive §11 — geometry/trigonometry.
 * HF-MAT-C-17-07's own one eligible family (triangle-task.sin.right-
 * triangle.v1), reused across 3 slots per §9 — a TECHNICAL VERIFICATION
 * slice, not a completed student lesson (2-4 slots is the directive's own
 * explicit bar for verification). Proves the curated-sequence engine with
 * a 3-stage widget (identify role, pick relation, calculate) and a real
 * JSXGraph board, genuinely unlike every fraction/equation widget.
 *
 * Same temporary-approval discipline as every other generated-*.spec.ts.
 */
const FAMILY_ID = "triangle-task.sin.right-triangle.v1";
const GENERATOR_VERSION = "triangle-task-v1";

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
      reviewer: "e2e-test-temporary@triangle-curated-sequence.spec.ts",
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

async function exploreUrl(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/explore`;
}

/** Parses "Siden c = 10 cm" / "Siden a = 10 cm" out of the generated
 * promptDa, same as generated-triangle.spec.ts's own helper. */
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

async function answerTriangleStep(page: Page) {
  const promptLocator = page.locator("main p.font-medium").first();
  await expect(promptLocator).toBeVisible({ timeout: 10000 });
  const promptText = (await promptLocator.textContent()) ?? "";
  const parsed = parseKnown(promptText);

  const identifyAnswer = parsed.unknownLetter === "a" ? "den modstående katete" : "hypotenusen";
  await page.getByRole("button", { name: identifyAnswer, exact: true }).click();
  await page.getByRole("button", { name: "sinus", exact: true }).click();

  // Independent cross-check: recompute from the parsed prompt, not the
  // server's stored answer key.
  const theta = (parsed.angle * Math.PI) / 180;
  const expected = parsed.knownLetter === "c" ? parsed.knownValue * Math.sin(theta) : parsed.knownValue / Math.sin(theta);
  const expectedRounded = Math.round(expected * 10) / 10;

  await page.getByPlaceholder(`${parsed.unknownLetter} = ?`).fill(String(expectedRounded));
  await page.getByRole("button", { name: "Tjek", exact: true }).click();
  // The grading signal, not "Næste opgave" — the LAST slot's correct
  // submission goes straight to the round-completion screen instead,
  // which never shows a "Næste opgave" button at all. This family's
  // FeedbackLine shows its own explanationDa text rather than a literal
  // "Rigtigt!" (confirmed in generated-triangle.spec.ts), always opening
  // with this phrase regardless of the generated numbers.
  await expect(page.getByText(/Derfor bruger vi sinus/)).toBeVisible({ timeout: 10000 });
}

test("HF-MAT-C-17-07's guided-practice round serves triangle-task.sin.right-triangle.v1 three times, finishing at 3", async ({ page }) => {
  await signUpTestUser(page, "triangle-curated-seq-e2e");
  await page.goto(await exploreUrl("HF-MAT-C-17-07"));

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await expect(lastStep).toBeVisible();
  await lastStep.click();
  await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();

  // The JSXGraph board actually renders (not a blank gap) for the first
  // instance — confirms real visual rendering, not just text/buttons.
  await expect(page.locator('[role="img"][aria-label*="retvinklet trekant" i]')).toBeVisible({ timeout: 10000 });

  await expect(page.getByText("Spørgsmål 1 af 3")).toBeVisible();
  await answerTriangleStep(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 2 af 3")).toBeVisible();
  await answerTriangleStep(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 3 af 3")).toBeVisible();
  await answerTriangleStep(page);

  await expect(page.getByText("Du nåede målet: 3 opgaver gennemført.")).toBeVisible();
});
