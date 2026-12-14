import { test, expect, type Page } from "@playwright/test";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, users, notes } from "../src/lib/db/schema";
import { exerciseInstances, exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { LEARNING_MODULES } from "../src/lib/lessons/learning-modules";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser verification of the curriculum-composition directive's §3
 * pilot: the five chapter-11 manuscript lessons HF-MAT-C-11-01..05 (each
 * its own four-block lesson) now present to the student as ONE coherent
 * learning module — "Eksponentielle funktioner: fremskrivningsfaktor og
 * begyndelsesværdi" — rather than five separate Afsnit sections, while
 * every member lesson's own identity, practice-round evidence, and
 * per-step completion stay fully intact underneath (chapters.ts's
 * mergeAfsnitRowsByModule — see tests/learning-modules.test.ts for the
 * pure-function unit coverage this real-browser spec complements).
 *
 * Same temporary-approval discipline as chapter11-pilot-session.spec.ts:
 * the isolated e2e branch starts with no production approval rows, so
 * this spec inserts and removes its own for the three families that
 * actually cover the module's five lessons.
 */
const FAMILIES = [
  { familyId: "exponential-function.model-from-context.v1", generatorVersion: "exponential-function-model-from-context-v1" },
  { familyId: "exponential-function.growth-factor.v1", generatorVersion: "exponential-function-growth-factor-v1" },
  { familyId: "exponential-function.classify-monotonicity.v1", generatorVersion: "exponential-function-monotonicity-v1" },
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
        reviewer: "e2e-test-temporary@chapter11-module-pilot.spec.ts",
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

async function openAccordion(page: Page, titleDa: string | RegExp) {
  const header = page.getByRole("button", { name: titleDa });
  if ((await header.getAttribute("aria-expanded")) !== "true") await header.click();
  return header.locator("xpath=..");
}

async function getActiveNumericAnswer(userId: string, lessonId: string): Promise<number> {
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

const pilotModule = LEARNING_MODULES[0];

test("the five chapter-11 pilot lessons present as one learning module, with a coherent journey across their manuscript boundaries", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-module-pilot-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

  const memberLessons = await db.select().from(lessons).where(inArray(lessons.catalogueCode, pilotModule.lessonCodes));
  const byCatalogueCode = new Map(memberLessons.map((l) => [l.catalogueCode, l]));
  const [lesson01, lesson02, lesson03] = pilotModule.lessonCodes.map((code) => byCatalogueCode.get(code));
  if (!lesson01 || !lesson01.chapterId) throw new Error(`${pilotModule.lessonCodes[0]} or its chapterId not found`);
  if (!lesson02) throw new Error(`${pilotModule.lessonCodes[1]} not found`);
  if (!lesson03) throw new Error(`${pilotModule.lessonCodes[2]} not found`);

  // Distinctive, DB-seeded per-lesson notes — not asserting on any
  // specific manuscript content block (which content exists varies by
  // environment), but directly proving the thing this pilot is actually
  // about: a step reached INSIDE the merged module still resolves
  // notes/discuss/grading against its own real, correct owning lesson,
  // not the module's representative lesson.
  await db.insert(notes).values([
    { userId: user.id, lessonId: lesson01.id, content: `note-for-${lesson01.catalogueCode}` },
    { userId: user.id, lessonId: lesson03.id, content: `note-for-${lesson03.catalogueCode}` },
  ]);

  await page.goto(`/chapters/${lesson01.chapterId}`);

  // The module shows as ONE section, titled with the module's own
  // (combined, cross-lesson) title — not five separate "Afsnit" rows for
  // five separate lesson titles.
  const container = await openAccordion(page, new RegExp(pilotModule.titleDa.slice(0, 30)));

  // The module's own combined learning objective is shown — not any one
  // member lesson's own objectiveDa alone.
  await expect(page.getByText(pilotModule.objectiveDa)).toBeVisible();

  // Every member lesson contributes its own generated-practice step —
  // exactly 5 "Øv dig" rows under this one section, proving all 5
  // manuscript objectives are really present, composed, not dropped.
  const practiceButtons = container.getByRole("button", { name: /^Øv dig/ });
  await expect(practiceButtons).toHaveCount(5);

  // §10 completion-report screenshot — the real student-facing module,
  // open, at a desktop width.
  await page.screenshot({ path: ".tmp/screenshots/module-pilot-desktop.png", fullPage: true });

  // Jump straight to the SECOND member lesson's practice step and solve
  // it for real, through the exact same PracticeSession/generated-widget
  // pipeline a solo lesson uses — proving no parallel curriculum engine
  // was built for this pilot.
  await practiceButtons.nth(1).click();

  const input = page.getByPlaceholder("Dit svar");
  await input.waitFor();

  // UNIFIED LEARNING EXPERIENCE directive §5/§6: one correct answer no
  // longer completes the step — only reaching the round's own target
  // (8 questions) does. Driving the real round to completion here (not
  // just one question) is what makes the isolation check below a genuine
  // proof: it confirms a REAL earned completion stays scoped to lesson
  // 02's own step, not a false positive from nothing ever completing
  // anywhere.
  for (let i = 0; i < 8; i++) {
    const expected = await getActiveNumericAnswer(user.id, lesson02.id);
    await input.fill(String(expected).replace(".", ","));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
    if (i < 7) {
      await page.getByRole("button", { name: "Næste opgave" }).click();
      await input.waitFor();
    }
  }
  await expect(page.getByText("Du nåede målet: 8 opgaver gennemført.")).toBeVisible();

  // "Næste" crosses straight from lesson 02's practice step into lesson
  // 03's own next step — real content from a DIFFERENT manuscript
  // lesson, reached with no navigation away from the module and no page
  // reload. Proven by switching to Notes and seeing lesson 03's OWN
  // seeded note (never lesson 01's or 02's) — definitive, DB-verifiable
  // evidence that StepBody/NotesEditor are wired to the step's real
  // owning lesson, not the module's representative lessonId.
  await page.getByRole("button", { name: "Næste", exact: true }).click();
  await page.getByRole("button", { name: "Noter", exact: true }).click();
  await expect(page.getByText(`note-for-${lesson03.catalogueCode}`)).toBeVisible();

  // Evidence isolation: finishing lesson 02's practice round must not
  // mark any OTHER member lesson's own practice step as complete.
  await page.reload();
  const reloadedContainer = await openAccordion(page, new RegExp(pilotModule.titleDa.slice(0, 30)));
  const reloadedPracticeButtons = reloadedContainer.getByRole("button", { name: /^Øv dig/ });
  await expect(reloadedPracticeButtons).toHaveCount(5);
  // Only the second (lesson 02's) practice row carries a checkmark —
  // nth(0)/(2)/(3)/(4) do not.
  for (const i of [0, 2, 3, 4]) {
    await expect(reloadedPracticeButtons.nth(i).locator("svg.text-emerald-500")).toHaveCount(0);
  }
  await expect(reloadedPracticeButtons.nth(1).locator("svg.text-emerald-500")).toHaveCount(1);
});

test("the module reads cleanly at a mobile viewport, with no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signUpTestUser(page, "ch11-module-pilot-mobile-e2e");

  const [firstLesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, pilotModule.lessonCodes[0])).limit(1);
  if (!firstLesson || !firstLesson.chapterId) throw new Error(`${pilotModule.lessonCodes[0]} or its chapterId not found`);

  await page.goto(`/chapters/${firstLesson.chapterId}`);
  await page.waitForSelector("text=Kapitelindhold");
  await openAccordion(page, new RegExp(pilotModule.titleDa.slice(0, 30)));

  // §10 completion-report screenshot — the same module, open, at the
  // mobile width the release-safety preflight's own overflow fix targeted.
  await page.screenshot({ path: ".tmp/screenshots/module-pilot-mobile.png", fullPage: true });

  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});
