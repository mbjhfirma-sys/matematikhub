import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for the three DISTINCT widget types introduced by
 * the HF-MAT-C-01 (arithmetic chapter) families — one representative per
 * widget, not all 7 families (per-family mathematical correctness is
 * already exhaustively covered by tools/curriculum-pipeline/
 * verify-arithmetic-families.ts at the database level and by
 * tests/exercise-generation-arithmetic.test.ts's pure-function tests; this
 * spec's job is to prove the UI itself actually works in a real browser —
 * typing into a plain input, toggling multi-select chips, and rendering
 * the inline SVG number line — not to re-derive every family's math):
 *
 * - rounding.precision.v1 (HF-MAT-C-01-07) — GeneratedNumericExercise,
 *   the shared widget also used by 4 other families in this chapter.
 * - number-sets.classify.v1 (HF-MAT-C-01-01) — GeneratedNumberSetExercise
 *   (multi-select chips).
 * - number-line.integer-arithmetic.v1 (HF-MAT-C-01-02) —
 *   GeneratedNumberLineExercise (the SVG number line + numeric input).
 *
 * Same temporary-approval discipline as the other generated-*.spec.ts
 * files — see generated-triangle.spec.ts's own comment.
 */
const FAMILIES = [
  { familyId: "rounding.precision.v1", generatorVersion: "rounding-precision-v1" },
  { familyId: "number-sets.classify.v1", generatorVersion: "number-sets-classify-v1" },
  { familyId: "number-line.integer-arithmetic.v1", generatorVersion: "number-line-integer-v1" },
];

const approvalRowIds: string[] = [];

test.beforeAll(async () => {
  for (const f of FAMILIES) {
    const before = await getFamilyApprovalStatus(f.familyId, f.generatorVersion);
    if (before !== "unreviewed") {
      throw new Error(`refusing to run: ${f.familyId}@${f.generatorVersion} is already "${before}", not "unreviewed"`);
    }
  }
  for (const f of FAMILIES) {
    const [inserted] = await db
      .insert(exerciseFamilyApprovals)
      .values({
        familyId: f.familyId,
        generatorVersion: f.generatorVersion,
        decision: "approved",
        reviewer: "e2e-test-temporary@generated-arithmetic.spec.ts",
        notes: "Temporary, test-only approval — removed in afterAll. Not a real production publication decision.",
      })
      .returning({ id: exerciseFamilyApprovals.id });
    approvalRowIds.push(inserted.id);
  }
});

test.afterAll(async () => {
  for (const id of approvalRowIds) {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, id));
  }
  for (const f of FAMILIES) {
    const after = await getFamilyApprovalStatus(f.familyId, f.generatorVersion);
    if (after !== "unreviewed") {
      throw new Error(`cleanup failed: ${f.familyId}@${f.generatorVersion} is "${after}" after teardown, expected "unreviewed"`);
    }
  }
});

async function exploreUrl(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/explore`;
}

test.describe("HF-MAT-C-01 arithmetic families — one real-browser check per distinct widget type", () => {
  test("rounding.precision.v1: GeneratedNumericExercise — type an answer, check, complete", async ({ page }) => {
    await signUpTestUser(page, "round-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-01-07"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await lastStep.click();

    const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
    const m = prompt.match(/Afrund (-?\d+),(\d{3}) til (\d) decimal/);
    if (!m) throw new Error(`could not parse rounding prompt: ${prompt}`);
    const thousandths = Number(m[1]) * 1000 + Number(m[2]) * (m[1].startsWith("-") ? -1 : 1);
    const targetDecimals = Number(m[3]) as 1 | 2;
    const expected =
      targetDecimals === 2
        ? (Math.floor(Math.abs(thousandths) / 10) + ((Math.abs(thousandths) % 10 >= 5 ? 1 : 0))) / 100
        : (Math.floor(Math.abs(thousandths) / 100) + ((Math.abs(thousandths) % 100 >= 50 ? 1 : 0))) / 10;
    const signedExpected = thousandths < 0 ? -expected : expected;

    await page.getByPlaceholder("Dit svar").fill(String(signedExpected).replace(".", ","));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

    // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer
    // must NOT complete the whole guided-practice activity — only
    // reaching the round's own target does.
    await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
    await stepButtons.first().click();
    await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
  });

  test("number-sets.classify.v1: GeneratedNumberSetExercise — toggle chips, check, complete", async ({ page }) => {
    await signUpTestUser(page, "sets-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-01-01"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await lastStep.click();

    const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";

    // Derive the correct set purely from the displayed value, independent
    // of the family's own internal params — a root (√k) is irrational
    // unless k is a perfect square; any plain integer is natural; a
    // negative integer is whole; a decimal/fraction is rational.
    let labels: string[];
    const rootMatch = prompt.match(/√(\d+)/);
    if (rootMatch) {
      const k = Number(rootMatch[1]);
      const isPerfectSquare = Number.isInteger(Math.sqrt(k));
      labels = isPerfectSquare ? ["naturligt tal", "helt tal", "rationalt tal", "reelt tal"] : ["irrationalt tal", "reelt tal"];
    } else {
      const numMatch = prompt.match(/hører\s+(-?\d+(?:,\d+)?)\s+til/);
      if (!numMatch) throw new Error(`could not parse number-sets prompt: ${prompt}`);
      const raw = numMatch[1].replace(",", ".");
      const value = Number(raw);
      const isInteger = Number.isInteger(value);
      if (isInteger && value >= 0) labels = ["naturligt tal", "helt tal", "rationalt tal", "reelt tal"];
      else if (isInteger) labels = ["helt tal", "rationalt tal", "reelt tal"];
      else labels = ["rationalt tal", "reelt tal"];
    }

    for (const label of labels) {
      await page.getByRole("button", { name: label, exact: true }).click();
    }
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

    // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer
    // must NOT complete the whole guided-practice activity — only
    // reaching the round's own target does.
    await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
    await stepButtons.first().click();
    await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
  });

  test("number-line.integer-arithmetic.v1: GeneratedNumberLineExercise — renders the SVG, type an answer, check, complete", async ({ page }) => {
    await signUpTestUser(page, "numline-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-01-02"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await lastStep.click();

    await expect(page.locator('svg[role="img"]')).toBeVisible();
    const rawPrompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
    // formatSigned wraps negative numbers in parentheses (e.g. "(-3)") for
    // display — stripped here so the parsing regexes don't need to track
    // paren placement separately from the sign itself.
    const prompt = rawPrompt.replace(/[()]/g, "");

    let expected: number;
    const moveMatch = prompt.match(/start ved (-?\d+).*?udregn.*?(-?\d+)\s*([+−])\s*(\d+)/i);
    const compareMatch = prompt.match(/størst:\s*(-?\d+)\s*eller\s*(-?\d+)/i);
    if (moveMatch) {
      const start = Number(moveMatch[2]);
      const sign = moveMatch[3] === "−" ? -1 : 1;
      const delta = Number(moveMatch[4]);
      expected = start + sign * delta;
    } else if (compareMatch) {
      expected = Math.max(Number(compareMatch[1]), Number(compareMatch[2]));
    } else {
      throw new Error(`could not parse number-line prompt: ${prompt}`);
    }

    await page.getByPlaceholder("Dit svar").fill(String(expected));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

    // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer
    // must NOT complete the whole guided-practice activity — only
    // reaching the round's own target does.
    await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
    await stepButtons.first().click();
    await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
  });
});
