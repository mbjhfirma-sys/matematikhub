import { test, expect, type Page } from "@playwright/test";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, users } from "../src/lib/db/schema";
import { exerciseInstances, exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser verification of the "UNIFIED STUDENT LEARNING EXPERIENCE"
 * directive's §4 pilot (Chapter 11, Eksponentielle funktioner) and §6
 * (shared practice session): a student answering a generated-practice
 * question correctly can keep practising — another question, no
 * navigation away, no manual regeneration — and, once done, is offered
 * the existing Demonstrate ("Vis hvad du kan") page as the next activity.
 * A second, abbreviated pass over a statistics lesson (chapter 19) proves
 * the same component works unchanged outside chapter 11 — no new
 * exercise family or chapter-specific code was written for either.
 *
 * Same temporary-approval discipline as generated-arithmetic.spec.ts: the
 * isolated e2e branch has no production approval rows at all (confirmed:
 * `pickApprovedFamily` returns null there for every lesson, including
 * ones other already-passing specs use for their OWN, non-family-gated
 * content), so this spec inserts and removes its own.
 */
const FAMILIES = [
  { familyId: "exponential-function.evaluate.v1", generatorVersion: "exponential-function-evaluate-v1" },
  { familyId: "statistics-basics.describe-dataset.v1", generatorVersion: "statistics-basics-describe-dataset-v1" },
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
        reviewer: "e2e-test-temporary@chapter11-pilot-session.spec.ts",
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

async function openLessonAccordion(page: Page, lessonTitle: string) {
  const header = page.getByRole("button", { name: new RegExp(lessonTitle) });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function getActiveAnswer(userId: string, lessonId: string): Promise<number> {
  const [row] = await db
    .select()
    .from(exerciseInstances)
    .where(
      and(
        eq(exerciseInstances.userId, userId),
        eq(exerciseInstances.lessonId, lessonId),
        eq(exerciseInstances.mode, "practise"),
        eq(exerciseInstances.isComplete, false),
      ),
    )
    .orderBy(desc(exerciseInstances.createdAt))
    .limit(1);
  if (!row) throw new Error(`no active practise instance for lesson ${lessonId}`);
  return (row.answerKey as { expected: number }).expected;
}

// Reads the real stored answer key for the student's current instance
// rather than parsing the displayed Danish prompt — this spec's job is to
// prove the session-loop UI works, not to re-derive each family's own
// math (already covered by tests/*.test.ts and math-verification).
async function answerCurrentQuestionCorrectly(page: Page, userId: string, lessonId: string) {
  const input = page.getByPlaceholder("Dit svar");
  await input.waitFor();
  const expected = await getActiveAnswer(userId, lessonId);
  await input.fill(String(expected).replace(".", ","));
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
}

test("Chapter 11 pilot: a student practises several questions in one sitting, then moves to independent demonstration", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-pilot-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-11-06 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();

  // New: the lesson's real, already-authored learning objective is now
  // surfaced in the stage header — no content was invented for this.
  if (lesson.objectiveDa) {
    await expect(page.getByText(lesson.objectiveDa)).toBeVisible();
  }

  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("1 opgave gennemført i denne øvelsesrunde.")).toBeVisible();

  // "Næste opgave" — no navigation away, no exiting the step — gets a
  // brand-new instance of the same family in place.
  await page.getByRole("button", { name: "Næste opgave" }).click();
  await expect(page.getByText("Rigtigt!")).toHaveCount(0);
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("2 opgaver gennemført i denne øvelsesrunde.")).toBeVisible();

  await page.getByRole("button", { name: "Jeg er færdig" }).click();
  await expect(page.getByText("2 opgaver gennemført.")).toBeVisible();

  const demonstrateLink = page.getByRole("link", { name: /Vis hvad du kan/ });
  await expect(demonstrateLink).toBeVisible();
  await demonstrateLink.click();
  await expect(page.getByRole("heading", { name: /Vis hvad du kan:/ })).toBeVisible();
});

test("the same practice session component works unchanged on a statistics lesson (chapter 19) — proving reusability", async ({ page }) => {
  const email = await signUpTestUser(page, "ch19-pilot-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-19-02")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-19-02 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Ugrupperede observationer");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();

  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("1 opgave gennemført i denne øvelsesrunde.")).toBeVisible();
  await page.getByRole("button", { name: "Næste opgave" }).click();
  await expect(page.getByText("Rigtigt!")).toHaveCount(0);

  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await page.getByRole("button", { name: "Jeg er færdig" }).click();
  await expect(page.getByRole("link", { name: /Vis hvad du kan/ })).toBeVisible();
});
