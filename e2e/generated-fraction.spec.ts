import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for GeneratedFractionExercise, the one shared
 * widget behind all 7 HF-MAT-C-02 (Brøkregning) families — two
 * representative checks, not all 7 (per-family mathematical correctness
 * is already exhaustively covered by tools/curriculum-pipeline/
 * verify-fraction-families.ts at the database level and by
 * tests/fraction.test.ts's pure-function tests; this spec's job is to
 * prove the two-input tæller/nævner UI and its visual aids actually
 * render and grade in a real browser):
 *
 * - fraction-meaning.visualize.v1 (HF-MAT-C-02-01) — the FractionBarDiagram
 *   IS the question; the answer is read directly off its own aria-label.
 * - fraction-simplify.reduce.v1 (HF-MAT-C-02-02) — proves an
 *   equivalent-but-unreduced answer is rejected before the fully reduced
 *   one is accepted, in a real browser, not just in the pure-function test.
 *
 * Same temporary-approval discipline as the other generated-*.spec.ts files.
 */
const FAMILIES = [
  { familyId: "fraction-meaning.visualize.v1", generatorVersion: "fraction-meaning-v1" },
  { familyId: "fraction-simplify.reduce.v1", generatorVersion: "fraction-simplify-v1" },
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
        reviewer: "e2e-test-temporary@generated-fraction.spec.ts",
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

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

test.describe("HF-MAT-C-02 fraction families — GeneratedFractionExercise", () => {
  test("fraction-meaning.visualize.v1: renders the fraction bar, reads the shaded amount off it, checks, completes", async ({ page }) => {
    await signUpTestUser(page, "fraction-meaning-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-02-01"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await lastStep.click();

    const diagram = page.locator('svg[role="img"][aria-label*="markeret"]');
    // UNIFIED LEARNING EXPERIENCE directive §10: HF-MAT-C-02-01 now has a
    // curated sequence (curated-sequences.ts), so resolving which family
    // this step needs chains an extra approval-aware lookup (slot's own
    // family, then the lesson-wide fallback) before the instance itself
    // is fetched — a longer, but still brief, "Henter øvelse…" than the
    // default timeout assumes.
    await expect(diagram).toBeVisible({ timeout: 10000 });
    const ariaLabel = (await diagram.getAttribute("aria-label")) ?? "";
    const m = ariaLabel.match(/^(\d+) af (\d+) dele markeret/);
    if (!m) throw new Error(`could not parse fraction diagram aria-label: ${ariaLabel}`);
    const [, shaded, denominator] = m;

    await page.getByLabel("Tæller", { exact: true }).fill(shaded);
    await page.getByLabel("Nævner", { exact: true }).fill(denominator);
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

    // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer
    // must NOT complete the whole guided-practice activity — only
    // reaching the round's own target does.
    await expect(page.getByText(/opgave(r)? gennemført i denne øvelsesrunde\./)).toBeVisible();
    await stepButtons.first().click();
    await expect(lastStep).not.toHaveClass(/bg-emerald-100/);
  });

  test("fraction-simplify.reduce.v1: an unreduced-but-equal answer is rejected before the fully reduced one is accepted", async ({ page }) => {
    await signUpTestUser(page, "fraction-simplify-e2e");
    await page.goto(await exploreUrl("HF-MAT-C-02-02"));

    const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
    const lastStep = stepButtons.last();
    await lastStep.click();

    const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
    const m = prompt.match(/Forkort brøken (\d+)\/(\d+)/);
    if (!m) throw new Error(`could not parse fraction-simplify prompt: ${prompt}`);
    const numerator = Number(m[1]);
    const denominator = Number(m[2]);
    const divisor = gcd(numerator, denominator);
    const reducedN = numerator / divisor;
    const reducedD = denominator / divisor;

    // First submit an equivalent-but-unreduced answer (double the fully
    // reduced terms) — must be rejected with the specific "not reduced"
    // feedback, not silently accepted for being numerically equal.
    await page.getByLabel("Tæller", { exact: true }).fill(String(reducedN * 2));
    await page.getByLabel("Nævner", { exact: true }).fill(String(reducedD * 2));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText(/ikke forkortet helt/)).toBeVisible({ timeout: 10000 });

    // Now submit the fully reduced answer — must be accepted.
    await page.getByLabel("Tæller", { exact: true }).fill(String(reducedN));
    await page.getByLabel("Nævner", { exact: true }).fill(String(reducedD));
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
