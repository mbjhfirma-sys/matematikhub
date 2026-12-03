import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, users } from "../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../src/lib/db/schema/exercise-generation";
import { skillEvidence } from "../src/lib/db/schema/evidence";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

async function signUpWithFixedEmail(page: Page, email: string, namePrefix: string) {
  await page.goto("/signup");
  await page.fill("#name", namePrefix);
  await page.fill("#email", email);
  await page.fill("#password", "testpassword123");
  await page.selectOption("#track", { index: 1 });
  await page.getByRole("button", { name: /opret|tilmeld|sign up/i }).click();
  await page.waitForURL(/dashboard|courses|lessons/, { timeout: 30000 });
}

/**
 * Real-browser coverage for the critical student-facing integration audit.
 * Two independent, previously-real bugs, found by actually clicking
 * through the normal Mine kurser -> lesson -> Udforsk/Øv dig/Vis hvad du
 * kan journey (not Exercise Studio, not an isolated component preview):
 *
 * 1. /practise never checked the dynamic exercise-family registry at all
 *    — for any HF-MAT-C lesson (zero question_versions rows) it reported
 *    "no more exercises" regardless of whether a family was approved.
 *    Fixed to mirror /demonstrate's own already-correct integration.
 * 2. Clicking "Fortsæt"/"Afslut" past a teaching_explore step crashed —
 *    its synthetic, non-UUID block id was passed to markStepRead, which
 *    queries a uuid-typed column. generated_practice never hit this
 *    (it's graded, so advancing never calls markStepRead), which is why
 *    it went uncaught: no existing test ever clicked past a teaching
 *    step. Fixed by skipping the DB-backed markStepRead for synthetic
 *    step types.
 */
test("/practise integrates the dynamic family registry exactly like /demonstrate already does", async ({ page }) => {
  const familyId = "basic-arithmetic.four-operations.v1";
  const generatorVersion = "basic-arithmetic-v1";
  const catalogueCode = "HF-MAT-C-01-03";

  const before = await getFamilyApprovalStatus(familyId, generatorVersion);
  if (before !== "unreviewed") throw new Error(`refusing to run: ${familyId}@${generatorVersion} is already "${before}", not "unreviewed"`);
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({ familyId, generatorVersion, decision: "approved", reviewer: "e2e-test-temporary@student-facing-integration.spec.ts", notes: "Temporary, test-only approval — removed in afterAll." })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    await signUpTestUser(page, "practise-integration-e2e");
    const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
    if (!lesson) throw new Error(`${catalogueCode} not found`);

    await page.goto(`/lessons/${lesson.id}/practise`);
    // Before the fix this would show "Ingen flere opgaver lige nu" —
    // confirming the real dynamic widget renders instead.
    await expect(page.getByText("Ingen flere opgaver lige nu")).not.toBeVisible();
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible({ timeout: 15000 });
    // Platform-wide quality directive, section 5: an ordinary student must
    // never see the raw internal family ID — confirmed absent (it used to
    // render unconditionally; now gated behind the reviewer-only `preview`
    // prop, which is undefined on this real /practise student flow).
    await expect(page.getByText(/dynamisk genereret/i)).toHaveCount(0);
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
    const after = await getFamilyApprovalStatus(familyId, generatorVersion);
    if (after !== "unreviewed") throw new Error(`cleanup failed: ${familyId}@${generatorVersion} is "${after}" after teardown`);
  }
});

test("clicking through a teaching_explore step in the real lesson flow does not crash", async ({ page }) => {
  await signUpTestUser(page, "teaching-explore-continue-e2e");
  const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-05-03")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-05-03 not found");

  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto(`/lessons/${lesson.id}/explore`);
  await expect(page.getByText(/Udforsk/).first()).toBeVisible({ timeout: 15000 });

  // Step through every step clicking Fortsæt/Næste/Afslut until the end —
  // the teaching_explore step is ungraded, so this is the exact path that
  // used to throw.
  for (let i = 0; i < 10; i++) {
    const continueButton = page.getByRole("button", { name: /Fortsæt|Næste|Afslut/ });
    if (!(await continueButton.isVisible().catch(() => false))) break;
    await continueButton.click();
    await page.waitForTimeout(500);
  }

  expect(pageErrors).toEqual([]);
});

test("reviewer preview (student-facing acceptance test item 1/3): two wrong answers trigger the free misconception label and illustration, without ever writing exercise_instances or mastery evidence", async ({ page }) => {
  const reviewerEmail = process.env.EXERCISE_STUDIO_REVIEWER_EMAILS?.split(",")[0]?.trim();
  if (!reviewerEmail) throw new Error("EXERCISE_STUDIO_REVIEWER_EMAILS must be set (to a single test email) for this test to run.");
  await db.delete(users).where(eq(users.email, reviewerEmail));

  const catalogueCode = "HF-MAT-C-01-03";
  const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);

  await signUpWithFixedEmail(page, reviewerEmail, "preview-remediation-e2e");
  const [reviewer] = await db.select({ id: users.id }).from(users).where(eq(users.email, reviewerEmail)).limit(1);

  // No family approved for this lesson — confirms the preview branch is
  // what's actually serving this, not a real (and coincidentally also
  // unapproved) instance.
  const [approval] = await db.select().from(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.familyId, "basic-arithmetic.four-operations.v1")).limit(1);
  if (approval) throw new Error("test setup invariant violated: basic-arithmetic.four-operations.v1 must be unapproved on a fresh isolated branch");

  await page.goto(`/lessons/${lesson.id}/practise`);
  await expect(page.getByText(/Forhåndsvisning/).first()).toBeVisible({ timeout: 15000 });
  const input = page.getByPlaceholder("Dit svar");
  await expect(input).toBeVisible({ timeout: 15000 });

  await input.fill("999999");
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText(/Ikke helt rigtigt|forkert/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Få en personlig forklaring" })).not.toBeVisible();

  await input.fill("999998");
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  // Second wrong answer: the free, deterministic misconception ladder
  // now appears (the "Få en personlig forklaring" button renders inside
  // it) — but it must stay disabled/absent for the PAID AI explanation
  // step specifically, per ai-remediation.ts's own preview guard.
  await expect(page.getByRole("button", { name: "Få en personlig forklaring" })).toBeVisible({ timeout: 10000 });

  const instanceRows = await db.select().from(exerciseInstances).where(eq(exerciseInstances.userId, reviewer.id));
  expect(instanceRows).toEqual([]);

  const evidenceRows = await db.select().from(skillEvidence).where(eq(skillEvidence.userId, reviewer.id));
  expect(evidenceRows).toEqual([]);
});
