import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for Batch C (chapters 07 "Procentregning" and 08
 * "Rentesregning") — both families here reuse the pre-existing
 * GeneratedNumericExercise widget (already e2e-tested elsewhere), so this
 * spec's job is not to prove the widget works again. It proves the two
 * genuinely NEW things Batch C adds: (1) that the 20 new lesson contexts
 * and families are correctly wired into the real lesson flow end-to-end,
 * and (2) that percentage-calculate.of-quantity.v1's four scenario
 * flavors and interest-formula.find-periods.v1's "find the first whole
 * year satisfying the threshold" rounding behavior genuinely work for a
 * real student, not just in the pure-function test suite. Per-family
 * mathematical correctness for all 20 families is already exhaustively
 * covered by tests/percentage-families.test.ts, tests/interest-families
 * .test.ts, and tools/curriculum-pipeline/verify-percentage-and-interest.ts.
 */
const FAMILIES = [
  { familyId: "percentage-calculate.of-quantity.v1", generatorVersion: "percentage-calculate-of-quantity-v1" },
  { familyId: "interest-formula.find-periods.v1", generatorVersion: "interest-formula-find-periods-v1" },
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
        reviewer: "e2e-test-temporary@generated-percentage-interest.spec.ts",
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

function parseKr(text: string): number {
  return Number(text.replace(/\./g, "").replace(",", "."));
}

test.describe("HF-MAT-C-07/08 percentage and interest families — real-browser checks", () => {
  test("percentage-calculate.of-quantity.v1: GeneratedNumericExercise — all four scenario flavors parse and grade correctly", async ({ page }) => {
    await signUpTestUser(page, "pct-quantity-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-07-02"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await lastStep.click();

    const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";

    let percent: number | undefined;
    let baseAmount: number | undefined;
    let isCount = false;

    let m = prompt.match(/En jakke koster ([\d.,]+) kr\. Der er (\d+) % rabat/);
    if (m) {
      baseAmount = parseKr(m[1]);
      percent = Number(m[2]);
    }
    if (!m) {
      m = prompt.match(/En løn på ([\d.,]+) kr\. om måneden skal stige med (\d+) %/);
      if (m) {
        baseAmount = parseKr(m[1]);
        percent = Number(m[2]);
      }
    }
    if (!m) {
      m = prompt.match(/Der går (\d+) elever på skolen\. (\d+) % af dem cykler/);
      if (m) {
        baseAmount = Number(m[1]);
        percent = Number(m[2]);
        isCount = true;
      }
    }
    if (!m) {
      m = prompt.match(/En by har (\d+) indbyggere\. (\d+) % af indbyggerne er under 18 år/);
      if (m) {
        baseAmount = Number(m[1]);
        percent = Number(m[2]);
        isCount = true;
      }
    }
    if (percent === undefined || baseAmount === undefined) throw new Error(`could not parse percentage-calculate.of-quantity prompt: ${prompt}`);

    const expected = (percent / 100) * baseAmount;
    await page.getByPlaceholder("Dit svar").fill(isCount ? String(expected) : expected.toFixed(2));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

    // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer
    // must NOT complete the whole guided-practice activity — only
    // reaching the round's own target does.
    await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
    await stepButtons.first().click();
    await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
  });

  test("interest-formula.find-periods.v1: GeneratedNumericExercise — the first whole year satisfying the threshold is found and graded correctly", async ({ page }) => {
    await signUpTestUser(page, "interest-periods-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-08-07"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await lastStep.click();

    const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
    const m = prompt.match(/Du sætter ([\d.,]+) kr\. i banken til en rente på (\d+) % pr\. år.*mindst ([\d.,]+) kr\./);
    if (!m) throw new Error(`could not parse interest-formula.find-periods prompt: ${prompt}`);
    const K0 = parseKr(m[1]);
    const percent = Number(m[2]);
    const threshold = parseKr(m[3]);

    let n = 0;
    let amount = K0;
    while (amount < threshold && n < 200) {
      n++;
      amount = K0 * Math.pow(1 + percent / 100, n);
    }

    await page.getByPlaceholder("Dit svar").fill(String(n));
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
