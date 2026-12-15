import { test, expect, type Page } from "@playwright/test";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, users, practiceRounds, skills } from "../src/lib/db/schema";
import { exerciseInstances, exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { skillEvidence } from "../src/lib/db/schema/evidence";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { getActiveExerciseInstance, completeInstance } from "../src/lib/exercise-generation/instance-store";
import {
  getOrStartPracticeRound,
  startNewPracticeRound,
  getPracticeRoundSummary,
  finishPracticeRound,
  getOwnOpenPracticeRoundForLesson,
} from "../src/lib/lessons/practice-round-service";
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

async function getActiveAnswer(userId: string, lessonId: string, mode: "practise" | "demonstrate" = "practise"): Promise<number> {
  const [row] = await db
    .select()
    .from(exerciseInstances)
    .where(
      and(
        eq(exerciseInstances.userId, userId),
        eq(exerciseInstances.lessonId, lessonId),
        eq(exerciseInstances.mode, mode),
        eq(exerciseInstances.isComplete, false),
      ),
    )
    .orderBy(desc(exerciseInstances.createdAt))
    .limit(1);
  if (!row) throw new Error(`no active ${mode} instance for lesson ${lessonId}`);
  return (row.answerKey as { expected: number }).expected;
}

// Reads the real stored answer key for the student's current instance
// rather than parsing the displayed Danish prompt — this spec's job is to
// prove the session-loop UI works, not to re-derive each family's own
// math (already covered by tests/*.test.ts and math-verification).
async function answerCurrentQuestionCorrectly(page: Page, userId: string, lessonId: string, mode: "practise" | "demonstrate" = "practise") {
  const input = page.getByPlaceholder("Dit svar");
  await input.waitFor();
  const expected = await getActiveAnswer(userId, lessonId, mode);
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
  await expect(page.getByText("Du stoppede efter 2 af 8 opgaver.")).toBeVisible();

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

async function signUpWithFixedEmail(page: Page, email: string, namePrefix: string) {
  await page.goto("/signup");
  await page.fill("#name", namePrefix);
  await page.fill("#email", email);
  await page.fill("#password", "testpassword123");
  await page.selectOption("#track", { index: 1 });
  await page.getByRole("button", { name: /opret|tilmeld|sign up/i }).click();
  await page.waitForURL(/dashboard|courses|lessons/, { timeout: 30000 });
}

async function submitWrongAnswer(page: Page, wrongValue: string) {
  const input = page.getByPlaceholder("Dit svar");
  await input.waitFor();
  await input.fill(wrongValue);
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
}

async function answerWithHintThenCorrectly(page: Page, userId: string, lessonId: string, mode: "practise" | "demonstrate" = "practise") {
  await page.getByPlaceholder("Dit svar").waitFor();
  const expected = await getActiveAnswer(userId, lessonId, mode);
  await submitWrongAnswer(page, String(expected + 999).replace(".", ","));
  await expect(page.getByText(/Ikke helt rigtigt/)).toBeVisible();
  await page.getByRole("button", { name: /Vis hint/ }).click();
  await page.getByPlaceholder("Dit svar").fill(String(expected).replace(".", ","));
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
}

/**
 * "MATHHUB — COMPLETE THE LEARNING EXPERIENCE PILOT" directive's own
 * explicit real-browser verification list (§7, items 1-6): a persisted
 * round that survives reload and resumes the active question, a mix of
 * first-try/assisted completions, an accurate results breakdown read
 * back from real exercise_instances evidence (cross-checked directly
 * against the database, not just the rendered text), and chapter resume
 * now reflecting that guided practice really happened.
 */
test("a persisted practice round survives reload, resumes the active question, and reports an accurate, evidence-based summary", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-round-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-11-06 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  let container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  const practiceStepButton = container.getByRole("button", { name: /^Øv dig/ }).first();
  await expect(practiceStepButton.locator("svg.text-emerald-500")).toHaveCount(0);
  await practiceStepButton.click();

  // 1. Completing the first question.
  await expect(page.getByText("Spørgsmål 1 af 8")).toBeVisible();
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("1 opgave gennemført i denne øvelsesrunde.")).toBeVisible();
  await page.getByRole("button", { name: "Næste opgave" }).click();

  // 2. Reloading the page. 3. Resuming the same learning round — the
  // persisted count (1) and the still-incomplete second instance must
  // both survive, not reset to "Spørgsmål 1 af 8". The round isn't
  // finished yet, so re-entering this exact step (not the chapter's own
  // default landing step, unrelated to this check) must resume it, not
  // start over.
  await page.reload();
  container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();
  await expect(page.getByText("Spørgsmål 2 af 8")).toBeVisible();

  // 4. Submitting an incorrect answer and using assistance.
  await answerWithHintThenCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("2 opgaver gennemført i denne øvelsesrunde.")).toBeVisible();
  await page.getByRole("button", { name: "Næste opgave" }).click();

  // 5. Completing the remaining questions (two more, both first-try).
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await page.getByRole("button", { name: "Næste opgave" }).click();
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("4 opgaver gennemført i denne øvelsesrunde.")).toBeVisible();

  // 6. Viewing accurate session results.
  await page.getByRole("button", { name: "Jeg er færdig" }).click();
  await expect(page.getByText("Du stoppede efter 4 af 8 opgaver.")).toBeVisible();
  await expect(page.getByText("3 rigtige i første forsøg.")).toBeVisible();
  await expect(page.getByText("1 løst med hjælp fra et hint.")).toBeVisible();
  await expect(page.getByText(/løst efter et par forsøg/)).toHaveCount(0);

  const [finishedRound] = await db
    .select()
    .from(practiceRounds)
    .where(and(eq(practiceRounds.userId, user.id), eq(practiceRounds.lessonId, lesson.id)))
    .orderBy(desc(practiceRounds.startedAt))
    .limit(1);
  expect(finishedRound.finishedAt).not.toBeNull();

  // UNIFIED LEARNING EXPERIENCE directive §5/§6: stopping early (4 of 8,
  // via "Jeg er færdig") is a real, persisted, FINISHED round — but it
  // never reached its target, so it must NOT grant step-level completion
  // credit. Chapter resume must still show this step as not-done, exactly
  // as it was before the round started.
  await page.reload();
  container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  const finishedPracticeStepButton = container.getByRole("button", { name: /^Øv dig/ }).first();
  await expect(finishedPracticeStepButton.locator("svg.text-emerald-500")).toHaveCount(0);

  // Re-enter the (now finished) round's step to reach its results panel
  // and the Demonstrate bridge — unrelated to the checkmark check above.
  await finishedPracticeStepButton.click();

  // 7. Completing an independent demonstration. 8. Verifying persisted
  // learning evidence, and that it classifies assistance correctly.
  const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) throw new Error(`no skill/objective mapping found for pilot lesson ${lesson.id} — directive §5's "confirm the actual mapping exists" check failed`);

  // Baseline before Demonstrate: the guided-practice round itself already
  // records *practise* evidence (recordPractiseResult) for every correct
  // completion, including the hint-assisted one — hintUsedFlag/state are
  // therefore already non-default here. `independentCorrectCount` is the
  // one field ONLY an independent Demonstrate completion ever touches
  // (recordDemonstrateResult), so it's the reliable signal below, not
  // hintUsedFlag/state.
  const [evidenceBeforeDemonstrate] = await db.select().from(skillEvidence).where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id))).limit(1);
  expect(evidenceBeforeDemonstrate?.independentCorrectCount ?? 0).toBe(0);

  const demonstrateLink = page.getByRole("link", { name: /Vis hvad du kan/ });
  await demonstrateLink.click();
  await expect(page.getByRole("heading", { name: /Vis hvad du kan:/ })).toBeVisible();

  // A genuinely independent attempt — correct on the first try, no hint.
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id, "demonstrate");
  const [evidenceAfterIndependent] = await db.select().from(skillEvidence).where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id))).limit(1);
  expect(evidenceAfterIndependent.independentCorrectCount).toBe(1);

  // A second, fresh demonstrate instance — this time assisted by a hint.
  // The brief requires this to be classified as supported learning, not
  // independent mastery: independentCorrectCount must NOT increase.
  await page.goto(`/lessons/${lesson.id}/demonstrate`);
  await answerWithHintThenCorrectly(page, user.id, lesson.id, "demonstrate");
  const [evidenceAfterAssisted] = await db.select().from(skillEvidence).where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id))).limit(1);
  expect(evidenceAfterAssisted.independentCorrectCount).toBe(1);
  expect(evidenceAfterAssisted.hintUsedFlag).toBe(true);
  expect(evidenceAfterAssisted.state).toBe("demonstrated_supported");
});

test("reviewer preview of an unapproved family never creates a persisted practice round", async ({ page }) => {
  const reviewerEmail = process.env.EXERCISE_STUDIO_REVIEWER_EMAILS?.split(",")[0]?.trim();
  if (!reviewerEmail) throw new Error("EXERCISE_STUDIO_REVIEWER_EMAILS must be set (to a single test email) for this test to run.");
  await db.delete(users).where(eq(users.email, reviewerEmail));

  const catalogueCode = "HF-MAT-C-01-03";
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);

  const approvalBefore = await getFamilyApprovalStatus("basic-arithmetic.four-operations.v1", "basic-arithmetic-v1");
  if (approvalBefore !== "unreviewed") {
    throw new Error("test setup invariant violated: basic-arithmetic.four-operations.v1 must be unapproved on a fresh isolated branch");
  }

  await signUpWithFixedEmail(page, reviewerEmail, "preview-round-e2e");
  const [reviewer] = await db.select({ id: users.id }).from(users).where(eq(users.email, reviewerEmail)).limit(1);

  await page.goto(`/lessons/${lesson.id}/explore`);
  // The preview step is appended after this lesson's real authored
  // content blocks, as its own tab in the step bar — select it.
  await page.getByTitle("Øv dig — forhåndsvisning").click();
  await expect(page.getByText(/Forhåndsvisning/).first()).toBeVisible({ timeout: 15000 });
  const input = page.getByPlaceholder("Dit svar");
  await expect(input).toBeVisible({ timeout: 15000 });
  await input.fill("42");
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();

  const rounds = await db.select().from(practiceRounds).where(eq(practiceRounds.userId, reviewer.id));
  expect(rounds).toEqual([]);
});

test("getOrStartPracticeRound is race-safe: two concurrent calls for the same (user, lesson) never create two open rounds", async ({ page }) => {
  const email = await signUpTestUser(page, "practice-round-race-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-11-06 not found");

  const [a, b] = await Promise.all([getOrStartPracticeRound(user.id, lesson.id), getOrStartPracticeRound(user.id, lesson.id)]);
  expect(a.id).toEqual(b.id);

  const openRounds = await db
    .select()
    .from(practiceRounds)
    .where(and(eq(practiceRounds.userId, user.id), eq(practiceRounds.lessonId, lesson.id)));
  expect(openRounds.length).toBe(1);
});

/**
 * "MATHHUB — PILOT RELEASE GATE" directive §1/§5: an instance created
 * before any round existed (the exact shape a standalone /practise visit,
 * or simply revisiting the lesson, would leave behind) must become part
 * of the round that starts around it, not sit invisibly uncounted.
 */
test("a pre-existing unfinished exercise (created before any round existed) is claimed into the round that starts around it", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-orphan-claim-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-11-06 or its chapterId not found");

  // The exact call a round-unaware caller (e.g. the standalone /practise
  // page) makes — no practiceRoundId, so the resulting instance is a
  // true orphan.
  const orphan = await getActiveExerciseInstance(user.id, lesson.catalogueCode, "practise");
  if (orphan.status !== "active") throw new Error("expected an active instance");
  const [orphanRowBefore] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.id, orphan.instance.id)).limit(1);
  expect(orphanRowBefore.practiceRoundId).toBeNull();

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();
  await expect(page.getByText("Spørgsmål 1 af 8")).toBeVisible();

  // Wait for the widget's OWN getOrCreateActiveInstance call — a
  // separate round-trip from the progress text above — to actually
  // resolve (and claim the orphan) before checking the database.
  await page.getByPlaceholder("Dit svar").waitFor();
  const [claimedRow] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.id, orphan.instance.id)).limit(1);
  expect(claimedRow.practiceRoundId).not.toBeNull();

  // Completing it now counts toward the round — it wasn't silently
  // excluded just because it predates the round.
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("1 opgave gennemført i denne øvelsesrunde.")).toBeVisible();
});

/**
 * UNIFIED LEARNING EXPERIENCE directive §2/§3: the guided-practice
 * target (8 questions, the directive's own "typically 6-10, 8 a useful
 * default") must have real, self-contained behavior — reaching it
 * finishes the round on its own, with no explicit "Jeg er færdig" click
 * anywhere in this test.
 */
test("reaching the eight-question target finishes the round automatically, without an explicit 'Jeg er færdig' click", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-target-autofinish-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-11-06 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();

  for (let i = 0; i < 8; i++) {
    await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
    if (i < 7) await page.getByRole("button", { name: "Næste opgave" }).click();
  }

  await expect(page.getByText("Du nåede målet: 8 opgaver gennemført.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Jeg er færdig" })).toHaveCount(0);

  const [round] = await db
    .select()
    .from(practiceRounds)
    .where(and(eq(practiceRounds.userId, user.id), eq(practiceRounds.lessonId, lesson.id)))
    .orderBy(desc(practiceRounds.startedAt))
    .limit(1);
  expect(round.finishedAt).not.toBeNull();
  expect(round.resultSnapshot).not.toBeNull();
});

async function nextStepIsUnlocked(page: Page): Promise<boolean> {
  const kapitelDone = await page.getByText("Kapitel gennemført").count();
  const nextButton = await page.getByRole("button", { name: "Næste", exact: true }).count();
  return kapitelDone > 0 || nextButton > 0;
}

/**
 * Learning-integrity corrective pass, bug #3: PracticeSession's own
 * completion gate used to check `state.finished` (true both when the
 * round reaches its target AND when it's closed early by a concurrent
 * "Jeg er færdig" in another tab) instead of `state.reachedTarget`.
 * Reproduced deterministically the same way this file's other race tests
 * are (calling the service layer directly to force the exact ordering a
 * second tab would produce, rather than relying on real wall-clock
 * timing): a second "tab" finishes the round early while this tab's own
 * widget is still mid-question, then this tab grades that question —
 * ChapterPlayer must not unlock the next step from that grading alone.
 *
 * Uses HF-MAT-C-19-02, not the chapter-11 pilot lesson above: HF-MAT-C-
 * 11-06 now carries a 3-slot curated sequence (curated-sequences.ts, added
 * by the later §11 verification pass), which overrides its round target to
 * 3 — a pre-existing, already-ledgered condition (learning-integrity bug
 * #5, explicitly deferred to when chapter 11 itself is processed), not
 * something this task touches. HF-MAT-C-19-02 has no curated sequence, so
 * its round target is the real default (8), keeping this test scoped to
 * the `reachedTarget`/`finished` distinction alone.
 */
test("grading a question after a concurrent 'Jeg er færdig' already finished the round early does not unlock the next step", async ({ page }) => {
  const email = await signUpTestUser(page, "ch19-race-ongraded-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-19-02")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-19-02 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Ugrupperede observationer");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();

  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("1 opgave gennemført i denne øvelsesrunde.")).toBeVisible();
  await page.getByRole("button", { name: "Næste opgave" }).click();
  await page.getByPlaceholder("Dit svar").waitFor();
  expect(await nextStepIsUnlocked(page)).toBe(false);

  // A second tab finishes the SAME round early (1 of 8, reachedTarget
  // false) while this tab's second question is still active and
  // unanswered — the exact ordering a single tab's own "Jeg er færdig"
  // button cannot produce, since it hides the active widget immediately.
  const [round] = await db
    .select()
    .from(practiceRounds)
    .where(and(eq(practiceRounds.userId, user.id), eq(practiceRounds.lessonId, lesson.id)))
    .orderBy(desc(practiceRounds.startedAt))
    .limit(1);
  await finishPracticeRound(round.id, user.id, lesson.id);

  // This tab now grades its still-active second question — the widget's
  // own onGraded fires regardless of the round's state elsewhere, fetching
  // a round state that is now finished=true but reachedTarget=false.
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("Du stoppede efter 1 af 8 opgaver.")).toBeVisible();

  expect(await nextStepIsUnlocked(page)).toBe(false);
});

/**
 * The positive-path counterpart to the race test above, on the same
 * unaffected lesson: genuinely reaching the round's target DOES unlock the
 * containing step's own "Næste"/"Kapitel gennemført" control in
 * ChapterPlayer, with no reload — the bug-#3 fix above must not regress
 * this, the far more common case.
 */
test("genuinely reaching the round's target unlocks the next step", async ({ page }) => {
  const email = await signUpTestUser(page, "ch19-target-unlocks-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-19-02")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-19-02 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Ugrupperede observationer");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();
  expect(await nextStepIsUnlocked(page)).toBe(false);

  for (let i = 0; i < 8; i++) {
    await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
    if (i < 7) await page.getByRole("button", { name: "Næste opgave" }).click();
  }

  await expect(page.getByText("Du nåede målet: 8 opgaver gennemført.")).toBeVisible();
  expect(await nextStepIsUnlocked(page)).toBe(true);
});

/**
 * Directive §1/§2: "finished-round results cannot silently change
 * afterward." Proves the frozen snapshot, not just the UI text — a real
 * exercise instance completed afterward and directly associated with the
 * already-finished round (the exact shape a stray late claim would take)
 * must have zero effect on what the round reports, both from the service
 * and from the page.
 */
test("a finished round's results stay fixed even if another exercise instance later ends up associated with it", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-stable-results-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-11-06 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);
  const container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await page.getByRole("button", { name: "Jeg er færdig" }).click();
  await expect(page.getByText("Du stoppede efter 1 af 8 opgaver.")).toBeVisible();

  const [round] = await db
    .select()
    .from(practiceRounds)
    .where(and(eq(practiceRounds.userId, user.id), eq(practiceRounds.lessonId, lesson.id)))
    .orderBy(desc(practiceRounds.startedAt))
    .limit(1);
  expect(round.finishedAt).not.toBeNull();
  const snapshotAtFinish = round.resultSnapshot;

  const another = await getActiveExerciseInstance(user.id, lesson.catalogueCode, "practise", round.id);
  if (another.status !== "active") throw new Error("expected an active instance");
  await completeInstance(another.instance.id, user.id, 1, 1);

  const summaryAfter = await getPracticeRoundSummary(round);
  expect(summaryAfter).toEqual(snapshotAtFinish);

  await page.reload();
  const refreshedContainer = await openLessonAccordion(page, "Beregning af funktionsværdier");
  await refreshedContainer.getByRole("button", { name: /^Øv dig/ }).first().click();
  await expect(page.getByText("Du stoppede efter 1 af 8 opgaver.")).toBeVisible();
});

/**
 * Directive §1: "concurrent browser tabs cannot corrupt round membership"
 * — the instance-level counterpart to the existing round-level race test
 * below, covering the new claim-on-concurrent-insert path.
 */
test("concurrent exercise-instance creation for the same (user, lesson, round) never creates two active instances or leaves one unclaimed", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-instance-race-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-11-06 not found");

  const round = await getOrStartPracticeRound(user.id, lesson.id);
  const [a, b] = await Promise.all([
    getActiveExerciseInstance(user.id, lesson.catalogueCode, "practise", round.id),
    getActiveExerciseInstance(user.id, lesson.catalogueCode, "practise", round.id),
  ]);
  if (a.status !== "active" || b.status !== "active") throw new Error("expected both concurrent calls to return an active instance");
  expect(a.instance.id).toEqual(b.instance.id);

  const activeInstances = await db
    .select()
    .from(exerciseInstances)
    .where(and(eq(exerciseInstances.userId, user.id), eq(exerciseInstances.lessonId, lesson.id), eq(exerciseInstances.mode, "practise"), eq(exerciseInstances.isComplete, false)));
  expect(activeInstances.length).toBe(1);
  expect(activeInstances[0].practiceRoundId).toBe(round.id);
});

test("the persisted practice round works at a mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const email = await signUpTestUser(page, "ch11-mobile-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson || !lesson.chapterId) throw new Error("HF-MAT-C-11-06 or its chapterId not found");

  await page.goto(`/chapters/${lesson.chapterId}`);

  // Release-safety preflight §2 — "correct the reported mobile chapter
  // sidebar overflow." A long lesson title's unbreakable text used to
  // widen the whole grid track (missing `min-w-0` on the grid items, not
  // just the title's own span) — pinned here so it can't silently come
  // back.
  await page.waitForSelector("text=Kapitelindhold");
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

  const container = await openLessonAccordion(page, "Beregning af funktionsværdier");
  await container.getByRole("button", { name: /^Øv dig/ }).first().click();

  await expect(page.getByText("Spørgsmål 1 af 8")).toBeVisible();
  await answerCurrentQuestionCorrectly(page, user.id, lesson.id);
  await expect(page.getByText("1 opgave gennemført i denne øvelsesrunde.")).toBeVisible();
  await page.getByRole("button", { name: "Jeg er færdig" }).click();
  await expect(page.getByText("Du stoppede efter 1 af 8 opgaver.")).toBeVisible();
});

/**
 * Release-safety preflight §2 — "validate practice-round ownership, lesson
 * identity, practise mode and open status at the server boundary."
 * Ownership alone (the prior session's `getOwnPracticeRound`) would not
 * have caught either of these: a round for one lesson being used to claim
 * an instance for a different lesson, or an already-finished round (whose
 * snapshot is already frozen) still being treated as writable.
 */
test("getOwnOpenPracticeRoundForLesson rejects a round that belongs to a different lesson", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-boundary-lesson-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lessonA] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  const [lessonB] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-19-02")).limit(1);
  if (!lessonA || !lessonB) throw new Error("pilot lessons not found");

  const roundA = await getOrStartPracticeRound(user.id, lessonA.id);
  await expect(getOwnOpenPracticeRoundForLesson(roundA.id, user.id, lessonB.id)).rejects.toThrow();
});

test("getOwnOpenPracticeRoundForLesson rejects an already-finished round", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-boundary-finished-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-11-06 not found");

  const round = await getOrStartPracticeRound(user.id, lesson.id);
  await finishPracticeRound(round.id, user.id, lesson.id);
  await expect(getOwnOpenPracticeRoundForLesson(round.id, user.id, lesson.id)).rejects.toThrow();
});

/**
 * Release-safety preflight §2 — "prevent a previous (already-finished)
 * round's active exercise from being silently reused as an uncounted
 * question in a new round." Simulates the narrow case directly at the
 * service layer (a round finishing while its own in-flight instance is
 * still incomplete — not reachable through the normal UI today, but the
 * server boundary must not depend on that): the stale instance must never
 * be served under the new round, and must never be reparented onto it.
 */
test("a leftover incomplete instance from an old, now-finished round is closed out, never served under a new round", async ({ page }) => {
  const email = await signUpTestUser(page, "ch11-stale-instance-e2e");
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "HF-MAT-C-11-06")).limit(1);
  if (!lesson) throw new Error("HF-MAT-C-11-06 not found");

  const roundA = await getOrStartPracticeRound(user.id, lesson.id);
  const staleResult = await getActiveExerciseInstance(user.id, lesson.catalogueCode, "practise", roundA.id);
  if (staleResult.status !== "active") throw new Error("expected an active instance");
  const staleInstanceId = staleResult.instance.id;

  // Round A finishes (e.g. the student explicitly stops) while this
  // instance is still unanswered — the exact leftover shape the directive
  // describes.
  await finishPracticeRound(roundA.id, user.id, lesson.id);
  const roundB = await startNewPracticeRound(user.id, lesson.id);

  const freshResult = await getActiveExerciseInstance(user.id, lesson.catalogueCode, "practise", roundB.id);
  if (freshResult.status !== "active") throw new Error("expected an active instance");
  expect(freshResult.instance.id).not.toEqual(staleInstanceId);

  const [staleRow] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.id, staleInstanceId)).limit(1);
  expect(staleRow.isComplete).toBe(true);
  expect(staleRow.correctCount).toBe(0);
  expect(staleRow.totalCount).toBe(0);
  expect(staleRow.practiceRoundId).toBe(roundA.id); // never reparented onto round B

  const [freshRow] = await db.select().from(exerciseInstances).where(eq(exerciseInstances.id, freshResult.instance.id)).limit(1);
  expect(freshRow.practiceRoundId).toBe(roundB.id);

  // Curriculum-composition directive §6 — this abandoned, never-answered
  // instance (isComplete=true, totalCount=0, purely an administrative
  // closure) must never count as a successfully completed question in
  // round A's own summary.
  const [frozenRoundA] = await db.select().from(practiceRounds).where(eq(practiceRounds.id, roundA.id)).limit(1);
  const roundASummary = await getPracticeRoundSummary(frozenRoundA);
  expect(roundASummary.completedCount).toBe(0);
});
