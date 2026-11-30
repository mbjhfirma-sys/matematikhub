import { test, expect, type Page } from "@playwright/test";
import { eq, and } from "drizzle-orm";
import { db } from "../src/lib/db";
import { users } from "../src/lib/db/schema/auth";
import { lessons } from "../src/lib/db/schema/lessons";
import { exerciseInstances, exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";

/**
 * Real-browser coverage for Exercise Studio v2's preview-and-review
 * workbench. The property that matters most here is the one the
 * directive this batch implements explicitly called out: "administrative
 * preview activity must not affect real student mastery or progress."
 * preview.ts's design makes that true by construction (preview never
 * writes an `exercise_instances` row at all), but this test proves it
 * end-to-end in a real running app, not just by reading the source —
 * exactly the "run... integration checks... verify actual mathematical
 * actions" instruction this batch's own directive gave.
 *
 * Also covers the new approve/reject workflow, including that a reviewer
 * identity (not a client-supplied value) is what gets recorded.
 *
 * Requires EXERCISE_STUDIO_REVIEWER_EMAILS to include the fixed email this
 * spec signs up with:
 *   EXERCISE_STUDIO_REVIEWER_EMAILS="exercise-studio-reviewer@example.com" \
 *     npm run test:e2e:isolated -- e2e/exercise-studio-preview.spec.ts
 */
const FAMILY_ID = "number-sets.classify.v1";
const GENERATOR_VERSION = "number-sets-classify-v1";
const CATALOGUE_CODE = "HF-MAT-C-01-01";

async function signUpWithFixedEmail(page: Page, email: string, namePrefix: string) {
  await page.goto("/signup");
  await page.fill("#name", namePrefix);
  await page.fill("#email", email);
  await page.fill("#password", "testpassword123");
  await page.selectOption("#track", { index: 1 });
  await page.getByRole("button", { name: /opret|tilmeld|sign up/i }).click();
  await page.waitForURL(/dashboard|courses|lessons/, { timeout: 30000 });
}

test("previewing and completing an exercise in Exercise Studio writes nothing to exercise_instances", async ({ page }) => {
  const reviewerEmail = process.env.EXERCISE_STUDIO_REVIEWER_EMAILS?.split(",")[0]?.trim();
  if (!reviewerEmail) {
    throw new Error("EXERCISE_STUDIO_REVIEWER_EMAILS must be set (to a single test email) for this test to run.");
  }
  await db.delete(users).where(eq(users.email, reviewerEmail));
  await db.delete(exerciseFamilyApprovals).where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));

  await signUpWithFixedEmail(page, reviewerEmail, "studio-preview-reviewer");
  const [reviewer] = await db.select({ id: users.id }).from(users).where(eq(users.email, reviewerEmail)).limit(1);
  const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  await page.goto(`/admin/exercise-studio/${CATALOGUE_CODE}`);

  const inspectorPanel = page.locator("div", { has: page.getByRole("heading", { name: "Forventet svar, udregning og hints (kun synligt her)" }) }).last();
  const answerKeyJson = await inspectorPanel.locator("pre").first().textContent();
  if (!answerKeyJson) throw new Error("expected-answer JSON panel did not render");
  const answerKey = JSON.parse(answerKeyJson) as { accepted: string[] };
  expect(answerKey.accepted.length).toBeGreaterThan(0);

  const widgetPanel = page.locator("div", { has: page.getByRole("heading", { name: "Interaktiv forhåndsvisning (samme komponent som eleven ser)" }) }).last();
  for (const label of answerKey.accepted) {
    await widgetPanel.getByRole("button", { name: label, exact: true }).click();
  }
  await widgetPanel.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(widgetPanel.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

  // The decisive check: a real, completed exercise interaction just
  // happened in the browser, but it must not exist as a database row.
  const rows = await db.select().from(exerciseInstances).where(eq(exerciseInstances.userId, reviewer.id));
  expect(rows.length).toBe(0);

  await db.delete(users).where(eq(users.email, reviewerEmail));
});

test("approving and then requesting changes on a family records the real reviewer identity and timestamp", async ({ page }) => {
  const reviewerEmail = process.env.EXERCISE_STUDIO_REVIEWER_EMAILS?.split(",")[0]?.trim();
  if (!reviewerEmail) {
    throw new Error("EXERCISE_STUDIO_REVIEWER_EMAILS must be set (to a single test email) for this test to run.");
  }
  await db.delete(users).where(eq(users.email, reviewerEmail));
  await db.delete(exerciseFamilyApprovals).where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));

  await signUpWithFixedEmail(page, reviewerEmail, "studio-approval-reviewer");
  await page.goto(`/admin/exercise-studio/${CATALOGUE_CODE}`);

  const reviewSection = page.locator("div", { has: page.getByRole("heading", { name: "Godkendelse af denne family-version" }) }).last();
  await expect(reviewSection.getByText("registreret, uvurderet")).toBeVisible();

  // Rejecting without notes must be refused client-side, with no row written.
  await reviewSection.getByRole("button", { name: "Bed om ændringer" }).click();
  await expect(reviewSection.getByText("Skriv en begrundelse")).toBeVisible();
  let approvals = await db.select().from(exerciseFamilyApprovals).where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  expect(approvals.length).toBe(0);

  await reviewSection.getByPlaceholder(/Noter/).fill("Testafvisning fra e2e-spec — ikke en reel pædagogisk beslutning.");
  await reviewSection.getByRole("button", { name: "Bed om ændringer" }).click();
  await expect(reviewSection.getByText("afvist, skal ændres")).toBeVisible();

  approvals = await db.select().from(exerciseFamilyApprovals).where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  expect(approvals.length).toBe(1);
  expect(approvals[0].decision).toBe("needs_changes");
  expect(approvals[0].reviewer.toLowerCase()).toBe(reviewerEmail.toLowerCase());

  await reviewSection.getByRole("button", { name: "Godkend family" }).click();
  await expect(reviewSection.getByText("godkendt")).toBeVisible();
  approvals = await db
    .select()
    .from(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  expect(approvals.some((a) => a.decision === "approved" && a.reviewer.toLowerCase() === reviewerEmail.toLowerCase())).toBe(true);

  // Clean up — this spec's own test-only approval must not linger as a
  // real production publication decision on the isolated branch.
  await db.delete(exerciseFamilyApprovals).where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  await db.delete(users).where(eq(users.email, reviewerEmail));
});
