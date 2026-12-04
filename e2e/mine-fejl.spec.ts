import { test, expect, type Page, type Locator } from "@playwright/test";
import { eq, and, desc } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, users, exerciseInstances, exerciseFamilyApprovals } from "../src/lib/db/schema";
import { addFractions, reduceFraction } from "../src/lib/math/fraction";
import { signUpTestUser } from "./helpers";

const FAMILY_ID = "fraction-arithmetic.addition.v1";
const GENERATOR_VERSION = "fraction-arithmetic-v1";
const CATALOGUE_CODE = "HF-MAT-C-02-03";
const MAX_INSTANCE_ATTEMPTS = 15;

/**
 * Real-browser verification of "Mine fejl" (Learning Science directive §8)
 * against HF-MAT-C-02-03's own real fraction-addition misconception hook
 * (`fractionAdditionFamily.buildMisconceptionFeedbackDa`, fraction-
 * arithmetic.ts) — the same "added straight across" mistake that lesson's
 * own worked example and reasoning check already teach against.
 *
 * Deliberately drives TWO separate, independently-generated exercise
 * instances into the same real mistake, rather than one instance answered
 * wrong twice, because that distinction is the whole point of the
 * directive's "do not assign a specific misconception without sufficient
 * evidence": retrying one stuck problem is not a recurring pattern, two
 * different problems sharing the same mistake is. Also proves the >=2
 * instance bar is a real gate, not just documentation, by checking
 * /mine-fejl stays empty after exactly one qualifying instance.
 */

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function selectStep(container: Locator, stepTitle: string | RegExp) {
  await container.getByRole("button", { name: stepTitle }).first().click();
}

async function latestInstance(userId: string, lessonId: string) {
  const [row] = await db
    .select()
    .from(exerciseInstances)
    .where(and(eq(exerciseInstances.userId, userId), eq(exerciseInstances.lessonId, lessonId), eq(exerciseInstances.mode, "practise")))
    .orderBy(desc(exerciseInstances.createdAt))
    .limit(1);
  if (!row) throw new Error("no exercise instance found for this user/lesson yet");
  return row;
}

async function fillAndCheck(page: Page, numerator: number, denominator: number) {
  await page.getByPlaceholder("tæller").fill(String(numerator));
  await page.getByPlaceholder("nævner").fill(String(denominator));
  await page.getByRole("button", { name: "Tjek svar" }).click();
}

test("Mine fejl surfaces a misconception only once it recurs across two separate exercise instances, never from retries on one instance", async ({ page }) => {
  const email = await signUpTestUser(page, "mine-fejl-e2e");
  const [learner] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!learner) throw new Error("test user not found after signup");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error(`${CATALOGUE_CODE} or its chapterId not found`);

  await db
    .delete(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, FAMILY_ID), eq(exerciseFamilyApprovals.generatorVersion, GENERATOR_VERSION)));
  const [approval] = await db
    .insert(exerciseFamilyApprovals)
    .values({
      familyId: FAMILY_ID,
      generatorVersion: GENERATOR_VERSION,
      decision: "approved",
      reviewer: "e2e-test-temporary@mine-fejl.spec.ts",
      notes: "Temporary, test-only approval (null contentHash) — removed in finally.",
    })
    .returning({ id: exerciseFamilyApprovals.id });

  try {
    let qualifyingInstances = 0;

    for (let attempt = 0; attempt < MAX_INSTANCE_ATTEMPTS && qualifyingInstances < 2; attempt++) {
      await page.goto(`/chapters/${lesson.chapterId}`);
      const container = await openLessonAccordion(page, "Addition af brøker");
      await selectStep(container, "Øv dig — ny opgave hver gang");
      await expect(page.getByPlaceholder("tæller")).toBeVisible();

      const instance = await latestInstance(learner.id, lesson.id);
      const params = instance.params as { aN: number; aD: number; bN: number; bD: number };
      const correct = reduceFraction(addFractions({ n: params.aN, d: params.aD }, { n: params.bN, d: params.bD }));

      if (params.aD === params.bD) {
        // Equal denominators: adding straight across IS the correct
        // method here, so the misconception hook can never fire — answer
        // correctly and let the loop draw a fresh instance.
        await fillAndCheck(page, correct.n, correct.d);
        await expect(page.getByText("Rigtigt!")).toBeVisible();
        continue;
      }

      qualifyingInstances++;

      // The real "added numerators and denominators separately" mistake,
      // submitted twice — `wrongAttempts >= 2` is the same bar actions.ts
      // already requires before this family's specific hook's label is
      // both shown and persisted to misconceptionOccurrences.
      await fillAndCheck(page, params.aN + params.bN, params.aD + params.bD);
      await expect(page.getByText(/lagt tællere og nævnere sammen hver for sig/)).toBeVisible();
      await fillAndCheck(page, params.aN + params.bN, params.aD + params.bD);
      await expect(page.getByText(/lagt tællere og nævnere sammen hver for sig/)).toBeVisible();

      await fillAndCheck(page, correct.n, correct.d);
      await expect(page.getByText("Rigtigt!")).toBeVisible();

      await page.goto("/mine-fejl");
      if (qualifyingInstances === 1) {
        // One recurring instance is not yet "recurring" — must not be
        // surfaced as a confirmed pattern.
        await expect(page.getByText("Ingen tilbagevendende mønstre endnu")).toBeVisible();
        await expect(page.getByText(/lagt tællere og nævnere sammen hver for sig/)).toHaveCount(0);
      } else {
        await expect(page.getByText(/Addition af brøker/)).toBeVisible();
        await expect(page.getByText(/lagt tællere og nævnere sammen hver for sig/)).toBeVisible();
        await expect(page.getByText(/Set 2 gange/)).toBeVisible();
      }
    }

    expect(qualifyingInstances).toBe(2);
  } finally {
    await db.delete(exerciseFamilyApprovals).where(eq(exerciseFamilyApprovals.id, approval.id));
  }
});
