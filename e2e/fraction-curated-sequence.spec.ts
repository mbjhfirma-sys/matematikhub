import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * UNIFIED LEARNING EXPERIENCE directive §10 — proves the curated-sequence
 * mechanism end to end in a real browser across the full 8-objective
 * fraction pilot: HF-MAT-C-02-01's guided-practice round now serves
 * fraction-meaning.identify-part.v1 for its first two questions,
 * fraction-meaning.visualize.v1 for the next two, then
 * fraction-meaning.build-model.v1, fraction-meaning.complement.v1,
 * fraction-meaning.whole-from-part.v1 and finally
 * fraction-meaning.applied-problem.v1 (curated-sequences.ts), switching
 * WIDGETS per question (one "Dit svar" field, then separate
 * "tæller"/"nævner" fields, then a row of clickable parts, then back to
 * "Dit svar" for the three closing numeric objectives) rather than just
 * varying the same family's numbers. The round's own target is the
 * sequence's length (8), not the lesson-wide default of 8 by coincidence
 * — the assertion is against the sequence, never a hardcoded number.
 *
 * Same temporary-approval discipline as the other generated-*.spec.ts files.
 */
const FAMILIES = [
  { familyId: "fraction-meaning.identify-part.v1", generatorVersion: "fraction-meaning-identify-part-v1" },
  { familyId: "fraction-meaning.visualize.v1", generatorVersion: "fraction-meaning-v1" },
  { familyId: "fraction-meaning.build-model.v1", generatorVersion: "fraction-meaning-build-model-v1" },
  { familyId: "fraction-meaning.complement.v1", generatorVersion: "fraction-meaning-complement-v1" },
  { familyId: "fraction-meaning.whole-from-part.v1", generatorVersion: "fraction-meaning-whole-from-part-v1" },
  { familyId: "fraction-meaning.applied-problem.v1", generatorVersion: "fraction-meaning-applied-problem-v1" },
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
        reviewer: "e2e-test-temporary@fraction-curated-sequence.spec.ts",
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

/** Slot 0/1 — fraction-meaning.identify-part.v1's single-field widget. */
async function answerIdentifyPart(page: Page) {
  await expect(page.getByPlaceholder("Dit svar")).toBeVisible();
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const m = prompt.match(/I brøken (\d+)\/(\d+), hvad er (tælleren|nævneren)\?/);
  if (!m) throw new Error(`expected an identify-part prompt, got: ${prompt}`);
  const [, numerator, denominator, askFor] = m;
  await page.getByPlaceholder("Dit svar").fill(askFor === "tælleren" ? numerator : denominator);
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

/** Slot 2/3 — fraction-meaning.visualize.v1's two-field widget; the figure
 * IS the question, so the answer is read off its own aria-label. */
async function answerVisualize(page: Page) {
  // A longer timeout than the default: this fires right after a
  // "Næste opgave" click that just remounted a DIFFERENT widget
  // component (not just a fresh instance of the same one), which needs
  // its own network round-trip to fetch/create the instance before
  // anything but "Henter øvelse…" is on screen.
  await expect(page.getByPlaceholder("tæller")).toBeVisible({ timeout: 10000 });
  const label = await page.locator('[role="img"][aria-label*="dele markeret"]').getAttribute("aria-label");
  const m = label?.match(/(\d+) af (\d+) dele markeret/);
  if (!m) throw new Error(`expected a FractionBarDiagram aria-label, got: ${label}`);
  const [, shaded, denominator] = m;
  await page.getByPlaceholder("tæller").fill(shaded);
  await page.getByPlaceholder("nævner").fill(denominator);
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

/** Slot 4 — fraction-meaning.build-model.v1's clickable-parts widget; the
 * student constructs the model by clicking exactly `numerator` of the
 * `denominator` part buttons, read from the prompt's own fraction. */
async function answerBuildModel(page: Page) {
  const group = page.getByRole("group", { name: /Model med \d+ lige store dele/ });
  await expect(group).toBeVisible({ timeout: 10000 });
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const m = prompt.match(/brøken (\d+)\/(\d+)/);
  if (!m) throw new Error(`expected a build-model prompt naming the target fraction, got: ${prompt}`);
  const numerator = Number(m[1]);
  for (let i = 0; i < numerator; i++) {
    await group.getByRole("button", { name: `Del ${i + 1}`, exact: true }).click();
  }
  // Anchored to the progress line's own exact shape ("N af M dele
  // markeret") — a loose substring match on "N af" would also hit the
  // prompt's own wording ("...så N af dem er markeret").
  await expect(page.getByText(new RegExp(`^${numerator} af \\d+ dele markeret$`))).toBeVisible();
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

/** Slot 5 — fraction-meaning.complement.v1's single-field widget: how
 * many of the denominator's parts are NOT marked. */
async function answerComplement(page: Page) {
  await expect(page.getByPlaceholder("Dit svar")).toBeVisible({ timeout: 10000 });
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const m = prompt.match(/^(\d+) ud af (\d+) lige store dele af en figur er markeret\./);
  if (!m) throw new Error(`expected a complement prompt, got: ${prompt}`);
  const [, numerator, denominator] = m;
  await page.getByPlaceholder("Dit svar").fill(String(Number(denominator) - Number(numerator)));
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

/** Slot 6 — fraction-meaning.whole-from-part.v1's single-field widget:
 * the whole quantity, given the fraction and the part's own value. */
async function answerWholeFromPart(page: Page) {
  await expect(page.getByPlaceholder("Dit svar")).toBeVisible({ timeout: 10000 });
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const m = prompt.match(/^(\d+)\/(\d+) af en hel mængde er (\d+)\./);
  if (!m) throw new Error(`expected a whole-from-part prompt, got: ${prompt}`);
  const [, numerator, denominator, partValue] = m;
  const whole = (Number(partValue) / Number(numerator)) * Number(denominator);
  await page.getByPlaceholder("Dit svar").fill(String(whole));
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

/** Slot 7 — fraction-meaning.applied-problem.v1's single-field widget:
 * the part's value, given the fraction and the whole, wrapped in one of
 * three scenarios. The whole always precedes the "N/M" fraction in every
 * scenario's own wording, so one generic regex covers all three. */
async function answerAppliedProblem(page: Page) {
  await expect(page.getByPlaceholder("Dit svar")).toBeVisible({ timeout: 10000 });
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const m = prompt.match(/(\d+)\D+(\d+)\/(\d+)/);
  if (!m) throw new Error(`expected an applied-problem prompt, got: ${prompt}`);
  const [, whole, numerator, denominator] = m;
  const part = (Number(numerator) * Number(whole)) / Number(denominator);
  await page.getByPlaceholder("Dit svar").fill(String(part));
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

test("HF-MAT-C-02-01's guided-practice round serves a curated, heterogeneous sequence of all 8 fraction objectives, finishing at 8", async ({ page }) => {
  await signUpTestUser(page, "fraction-curated-seq-e2e");
  await page.goto(await exploreUrl("HF-MAT-C-02-01"));

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await expect(lastStep).toBeVisible();
  await lastStep.click();
  await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();

  await expect(page.getByText("Spørgsmål 1 af 8")).toBeVisible();
  await answerIdentifyPart(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 2 af 8")).toBeVisible();
  await answerIdentifyPart(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  // The real proof: the widget itself switches from the single "Dit svar"
  // field to the separate tæller/nævner fields, not just new numbers in
  // the same field.
  await expect(page.getByText("Spørgsmål 3 af 8")).toBeVisible();
  await expect(page.getByPlaceholder("Dit svar")).toHaveCount(0);
  await answerVisualize(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 4 af 8")).toBeVisible();
  await answerVisualize(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  // A third, genuinely different widget — clickable parts, not a typed field.
  await expect(page.getByText("Spørgsmål 5 af 8")).toBeVisible();
  await expect(page.getByPlaceholder("tæller")).toHaveCount(0);
  await answerBuildModel(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  // Back to a single "Dit svar" field for the three closing, numeric-
  // answer objectives — no clickable parts left.
  await expect(page.getByText("Spørgsmål 6 af 8")).toBeVisible();
  await expect(page.getByRole("group", { name: /Model med \d+ lige store dele/ })).toHaveCount(0);
  await answerComplement(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 7 af 8")).toBeVisible();
  await answerWholeFromPart(page);
  await page.getByRole("button", { name: "Næste opgave", exact: true }).click();

  await expect(page.getByText("Spørgsmål 8 af 8")).toBeVisible();
  await answerAppliedProblem(page);

  // Reaching the sequence's own length (8) finishes the round.
  await expect(page.getByText("Du nåede målet: 8 opgaver gennemført.")).toBeVisible();
});
