import { test, expect } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { signUpTestUser } from "./helpers";

/**
 * The one slice of the dynamic-delivery workflow that's actually safe for
 * the agent to verify in a real browser: that `/practice-dynamic` honestly
 * refuses to deliver a generated exercise while its family is unreviewed,
 * for BOTH registered families, rather than silently falling back to
 * something fake. No database writes beyond the normal signup flow — this
 * does not touch `exercise_family_approvals` at all. The rest of the
 * workflow (actual generation, interaction, persistence) is covered by
 * `e2e/generated-triangle.spec.ts` / `e2e/generated-equation.spec.ts`,
 * which the user runs directly (see MATHHUB_IMPLEMENTATION_LEDGER.md).
 */
async function lessonUrl(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/practice-dynamic`;
}

test.describe("/practice-dynamic honestly gates unreviewed families", () => {
  test("HF-MAT-C-17-07 (triangle-task.sin.right-triangle.v1)", async ({ page }) => {
    await signUpTestUser(page, "gate-tri-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-17-07"));
    await expect(page.getByText(/afventer stadig pædagogisk godkendelse/i)).toBeVisible();
  });

  test("HF-MAT-C-05-06 (linear-equation.two-step.v1)", async ({ page }) => {
    await signUpTestUser(page, "gate-eq-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-05-06"));
    await expect(page.getByText(/afventer stadig pædagogisk godkendelse/i)).toBeVisible();
  });
});
