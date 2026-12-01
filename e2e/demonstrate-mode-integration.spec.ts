import { test, expect } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, skills, users } from "../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../src/lib/db/schema/exercise-generation";
import { skillEvidence } from "../src/lib/db/schema/evidence";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser, checkStep } from "./helpers";

/**
 * Real-browser coverage for Directive I — "integrate dynamic generation
 * into Demonstrate mode" and the independent-assessment rules this
 * unlocks. The underlying mastery-evidence mechanics (mode separation,
 * the independent-correct/distinct-forms threshold, the duplicate-
 * completion guard, retention recheck) are already proven at the DB level
 * by tools/curriculum-pipeline/verify-demonstrate-mode-integration.ts;
 * this file covers what only a real browser session can exercise: the
 * "use server" action layer's remediation-withholding during genuine
 * independent assessment, and its reclassification to supported learning
 * the moment a student asks for a hint.
 */
const FAMILIES = [
  { familyId: "basic-arithmetic.four-operations.v1", generatorVersion: "basic-arithmetic-v1", catalogueCode: "HF-MAT-C-01-03" },
  { familyId: "linear-equation.two-step.v1", generatorVersion: "linear-equation-v1", catalogueCode: "HF-MAT-C-05-06" },
  { familyId: "fraction-meaning.visualize.v1", generatorVersion: "fraction-meaning-v1", catalogueCode: "HF-MAT-C-02-01" },
  { familyId: "percentage-calculate.of-quantity.v1", generatorVersion: "percentage-calculate-of-quantity-v1", catalogueCode: "HF-MAT-C-07-02" },
  { familyId: "function-notation.evaluate.v1", generatorVersion: "function-notation-evaluate-v1", catalogueCode: "HF-MAT-C-09-03" },
];

const approvalRowIds: string[] = [];

test.beforeAll(async () => {
  for (const f of FAMILIES) {
    const before = await getFamilyApprovalStatus(f.familyId, f.generatorVersion);
    if (before !== "unreviewed") throw new Error(`refusing to run: ${f.familyId}@${f.generatorVersion} is already "${before}", not "unreviewed"`);
  }
  for (const f of FAMILIES) {
    const [inserted] = await db
      .insert(exerciseFamilyApprovals)
      .values({
        familyId: f.familyId,
        generatorVersion: f.generatorVersion,
        decision: "approved",
        reviewer: "e2e-test-temporary@demonstrate-mode-integration.spec.ts",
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
    if (after !== "unreviewed") throw new Error(`cleanup failed: ${f.familyId}@${f.generatorVersion} is "${after}" after teardown, expected "unreviewed"`);
  }
});

async function lessonAndSkill(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) throw new Error(`${catalogueCode} has no skill row`);
  return { lesson, skill };
}

async function cleanupUser(email: string) {
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (!user) return;
  await db.delete(exerciseInstances).where(eq(exerciseInstances.userId, user.id));
  await db.delete(skillEvidence).where(eq(skillEvidence.userId, user.id));
}

/**
 * Shared shape for every family on `GeneratedNumericExercise` (a single
 * "Dit svar" field) — covers arithmetic, percentages, and functions, the
 * 3 of the brief's 5 named domains that share this exact widget. Fractions
 * and equations have their own input shapes and keep their own test bodies
 * below.
 */
function numericWithholdingTest(catalogueCode: string, namePrefix: string, domainLabel: string) {
  test(`${catalogueCode} (${domainLabel}): independent assessment withholds remediation until the student asks for a hint, then reclassifies as supported`, async ({ page }) => {
    const email = await signUpTestUser(page, namePrefix);
    try {
      const { lesson } = await lessonAndSkill(catalogueCode);
      await page.goto(`/lessons/${lesson.id}/demonstrate`);
      await expect(page.getByText(/Vis hvad du kan/).first()).toBeVisible({ timeout: 15000 });

      const input = page.getByPlaceholder("Dit svar");
      await expect(input).toBeVisible({ timeout: 15000 });

      // Two wrong answers — in practise mode this would already trigger
      // the misconception/illustration panel. During genuine independent
      // assessment it must not appear.
      await input.fill("999999");
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
      await expect(page.getByText(/Ikke helt rigtigt|forkert/).first()).toBeVisible();
      await input.fill("999998");
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
      await expect(page.getByText(/Ikke helt rigtigt|forkert/).first()).toBeVisible();
      await expect(page.getByRole("button", { name: "Få en personlig forklaring" })).not.toBeVisible();

      // Explicitly ask for help — the brief's "students may leave
      // independent assessment and request assistance" affordance.
      await page.getByRole("button", { name: "Vis hint" }).click();

      // A further wrong answer now resumes the normal remediation ladder.
      await input.fill("999997");
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
      await expect(page.getByRole("button", { name: "Få en personlig forklaring" })).toBeVisible({ timeout: 10000 });
    } finally {
      await cleanupUser(email);
    }
  });
}

test.describe("Demonstrate mode — dynamic generation integration", () => {
  numericWithholdingTest("HF-MAT-C-01-03", "demo-arith-e2e", "arithmetic");
  numericWithholdingTest("HF-MAT-C-07-02", "demo-pct-e2e", "percentages");
  numericWithholdingTest("HF-MAT-C-09-03", "demo-func-e2e", "functions");

  test("HF-MAT-C-02-01 (fractions): independent assessment withholds remediation until the student asks for a hint, then reclassifies as supported", async ({ page }) => {
    const email = await signUpTestUser(page, "demo-fraction-e2e");
    try {
      const { lesson } = await lessonAndSkill("HF-MAT-C-02-01");
      await page.goto(`/lessons/${lesson.id}/demonstrate`);
      await expect(page.getByText(/Vis hvad du kan/).first()).toBeVisible({ timeout: 15000 });

      const numerator = page.getByLabel("Tæller");
      const denominator = page.getByLabel("Nævner");
      await expect(numerator).toBeVisible({ timeout: 15000 });

      await numerator.fill("997");
      await denominator.fill("998");
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
      await expect(page.getByText(/Ikke helt rigtigt|forkert/).first()).toBeVisible();
      await numerator.fill("995");
      await denominator.fill("996");
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
      await expect(page.getByText(/Ikke helt rigtigt|forkert/).first()).toBeVisible();
      await expect(page.getByRole("button", { name: "Få en personlig forklaring" })).not.toBeVisible();

      await page.getByRole("button", { name: "Vis hint" }).click();

      await numerator.fill("993");
      await denominator.fill("994");
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
      await expect(page.getByRole("button", { name: "Få en personlig forklaring" })).toBeVisible({ timeout: 10000 });
    } finally {
      await cleanupUser(email);
    }
  });

  test("HF-MAT-C-05-06 (equations): demonstrate mode has its own instance separate from practise, and genuine unassisted completions earn independent mastery evidence that survives a refresh", async ({ page }) => {
    // This test does ~5 full page navigations (practise start, demonstrate,
    // then 3 fresh demonstrate instances in the loop) plus several server
    // round-trips each — genuinely more page compiles than most specs in
    // this suite. Confirmed via two standalone runs (46-48s) that the logic
    // itself is fast; only under sustained full-suite load did the default
    // 60s budget get exhausted by dev-server compile time, not by anything
    // this test asserts. Widening the budget, not any assertion.
    test.setTimeout(120_000);
    const email = await signUpTestUser(page, "demo-equation-e2e");
    try {
      const { lesson, skill } = await lessonAndSkill("HF-MAT-C-05-06");

      // Start (but don't finish) a practise-mode instance first, so we can
      // confirm the demonstrate flow below genuinely isn't reusing it.
      await page.goto(`/lessons/${lesson.id}/practice-dynamic`);
      await expect(page.locator("math-field")).toBeVisible({ timeout: 15000 });

      await page.goto(`/lessons/${lesson.id}/demonstrate`);
      await expect(page.getByText(/Vis hvad du kan/).first()).toBeVisible({ timeout: 15000 });
      await expect(page.locator("math-field")).toBeVisible({ timeout: 15000 });

      // Two wrong steps must not reveal the remediation ladder here either.
      await page.locator("math-field").evaluate((el: unknown) => (el as { setValue: (v: string) => void }).setValue("x=1"));
      await checkStep(page);
      await page.locator("math-field").evaluate((el: unknown) => (el as { setValue: (v: string) => void }).setValue("x=2"));
      await checkStep(page);
      await expect(page.getByRole("button", { name: "Få en personlig forklaring" })).not.toBeVisible();

      const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

      // Reach 3 independent-correct, distinct-form completions across
      // fresh demonstrate instances without ever asking for a hint —
      // reading each instance's own real solution from the DB (a student
      // doesn't get this; the test needs it to solve honestly-generated,
      // never-seen-before equations in one real move each).
      for (let i = 0; i < 3; i++) {
        await page.goto(`/lessons/${lesson.id}/demonstrate`);
        await expect(page.locator("math-field")).toBeVisible({ timeout: 15000 });
        const [row] = await db
          .select({ params: exerciseInstances.params })
          .from(exerciseInstances)
          .where(and(eq(exerciseInstances.userId, user.id), eq(exerciseInstances.lessonId, lesson.id), eq(exerciseInstances.mode, "demonstrate"), eq(exerciseInstances.isComplete, false)))
          .limit(1);
        const solutionX = (row?.params as { solutionX: number }).solutionX;
        await page.locator("math-field").evaluate((el: unknown, v: string) => (el as { setValue: (v: string) => void }).setValue(v), `x=${solutionX}`);
        await checkStep(page);
      }

      await page.reload();
      const [evidence] = await db.select().from(skillEvidence).where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id))).limit(1);
      expect(evidence?.state).toBe("demonstrated_independent");
      expect(evidence?.independentCorrectCount).toBe(3);
      expect(evidence?.independentFormsSeen.length).toBe(3);
    } finally {
      await cleanupUser(email);
    }
  });
});
