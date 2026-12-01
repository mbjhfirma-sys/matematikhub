import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, skills, users } from "../src/lib/db/schema";
import { exerciseFamilyApprovals, exerciseInstances } from "../src/lib/db/schema/exercise-generation";
import { skillEvidence } from "../src/lib/db/schema/evidence";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for Directive J item 5 — "provide a personalized
 * review queue using actual HF skill evidence." The `retainedCheckAt`
 * signal and the recompute logic it drives were already proven at the
 * DB level (verify-demonstrate-mode-integration.ts); this covers the new
 * part only a browser can show: a due skill actually appears on
 * /progress as an actionable item, and following it genuinely lands the
 * student on a fresh Demonstrate instance (reusing the dynamic
 * generation + Demonstrate-mode path from Directive I, not a dead link).
 */
const FAMILY = { familyId: "basic-arithmetic.four-operations.v1", generatorVersion: "basic-arithmetic-v1", catalogueCode: "HF-MAT-C-01-03" };

test("Directive J item 5: a due-for-review skill appears on /progress as an actionable item, and following it opens a fresh Demonstrate instance", async ({ page }) => {
  const before = await getFamilyApprovalStatus(FAMILY.familyId, FAMILY.generatorVersion);
  if (before !== "unreviewed") throw new Error(`refusing to run: ${FAMILY.familyId}@${FAMILY.generatorVersion} is already "${before}", not "unreviewed"`);
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY.familyId,
      generatorVersion: FAMILY.generatorVersion,
      decision: "approved",
      reviewer: "e2e-test-temporary@adaptive-review-queue.spec.ts",
      notes: "Temporary, test-only approval — removed at the end of this test.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  const email = await signUpTestUser(page, "review-queue-e2e");
  try {
    const [lesson] = await db.select({ id: lessons.id, titleDa: lessons.titleDa }).from(lessons).where(eq(lessons.catalogueCode, FAMILY.catalogueCode)).limit(1);
    if (!lesson) throw new Error(`${FAMILY.catalogueCode} not found`);
    const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
    if (!skill) throw new Error(`${FAMILY.catalogueCode} has no skill row`);
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

    // Simulate a student who already earned independent mastery, now due
    // for a retention recheck — the exact state `recordDemonstrateResult`
    // itself produces once the 7-day interval elapses, set directly here
    // rather than re-driving the whole evidence-earning flow again (that
    // path is already covered by demonstrate-mode-integration.spec.ts).
    await db.insert(skillEvidence).values({
      userId: user.id,
      skillId: skill.id,
      state: "demonstrated_independent",
      independentCorrectCount: 3,
      independentFormsSeen: ["a", "b", "c"],
      retainedCheckAt: new Date(Date.now() - 1000),
    });

    await page.goto("/progress");
    await expect(page.getByText("Klar til repetition").first()).toBeVisible({ timeout: 15000 });
    const queueLink = page.getByRole("link", { name: new RegExp(lesson.titleDa) });
    await expect(queueLink).toBeVisible();
    await expect(queueLink).toHaveAttribute("href", `/lessons/${lesson.id}/demonstrate`);

    await queueLink.click();
    await expect(page.getByText(/Vis hvad du kan/).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible({ timeout: 15000 });
  } finally {
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (user) {
      await db.delete(exerciseInstances).where(eq(exerciseInstances.userId, user.id));
      await db.delete(skillEvidence).where(eq(skillEvidence.userId, user.id));
    }
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
    const after = await getFamilyApprovalStatus(FAMILY.familyId, FAMILY.generatorVersion);
    if (after !== "unreviewed") throw new Error(`cleanup failed: ${FAMILY.familyId}@${FAMILY.generatorVersion} is "${after}" after teardown, expected "unreviewed"`);
  }
});
