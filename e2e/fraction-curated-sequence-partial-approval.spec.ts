import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Learning-integrity corrective pass, bug #6: HF-MAT-C-02-01's curated
 * 8-slot sequence (fraction-curated-sequence.spec.ts, all 6 families
 * approved) used to fall back PER SLOT whenever that slot's own family
 * wasn't approved yet — each unapproved slot independently picked
 * whichever family `pickApprovedFamily` found first, while an approved
 * slot (like slot 5's complement.v1, below) legitimately served its own
 * family. The result was a silently inconsistent mix: some slots honest,
 * some substituted, with no signal to the student or anything recorded
 * that the sequence wasn't really the curated one. The fix (Task 4) makes
 * the sequence an all-or-nothing unit: unless EVERY distinct family in it
 * is approved, the round ignores the sequence entirely and uses the
 * lesson's ordinary, single, lesson-wide `pickApprovedFamily` choice for
 * every slot — one honest fallback, never a per-slot patchwork.
 *
 * Approves only 2 of the 6 fraction families — visualize.v1 and
 * complement.v1 — leaving identify-part/build-model/whole-from-part/
 * applied-problem unapproved, so the sequence is NOT fully usable.
 * HF-MAT-C-02-01's own lesson context (hf-mat-c-02-01.ts) lists
 * `compatibleFamilyIds` with visualize.v1 first, so the lesson-wide
 * fallback `pickApprovedFamily` resolves to visualize.v1 for every one of
 * the 8 questions — including slot 5, which the curated sequence itself
 * would normally assign to complement.v1 (also approved here). That slot
 * is the real proof: complement.v1 being independently approved must NOT
 * make it appear there once the sequence as a whole isn't usable — this
 * test asserts slot 5 renders visualize.v1's own two-field widget, not
 * complement.v1's distinct single-field prompt.
 *
 * Same temporary-approval discipline as fraction-curated-sequence.spec.ts.
 */
const FAMILIES = [
  { familyId: "fraction-meaning.visualize.v1", generatorVersion: "fraction-meaning-v1" },
  { familyId: "fraction-meaning.complement.v1", generatorVersion: "fraction-meaning-complement-v1" },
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
        reviewer: "e2e-test-temporary@fraction-curated-sequence-partial-approval.spec.ts",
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

/** visualize.v1's own two-field widget (tæller/nævner) — mirrors
 * fraction-curated-sequence.spec.ts's own answerVisualize helper. Also
 * asserts complement.v1's distinct single-field prompt shape
 * ("N ud af M lige store dele...") is NOT what's on screen, so a slot
 * that complement.v1 itself is independently approved for (slot 5) can't
 * quietly pass this check by accident. */
async function answerVisualizeAndRejectComplement(page: Page) {
  await expect(page.getByPlaceholder("tæller")).toBeVisible({ timeout: 10000 });
  await expect(page.getByPlaceholder("Dit svar")).toHaveCount(0);
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  if (/^\d+ ud af \d+ lige store dele af en figur er markeret\./.test(prompt)) {
    throw new Error(`expected visualize.v1's prompt, got complement.v1's own: ${prompt}`);
  }

  const label = await page.locator('[role="img"][aria-label*="dele markeret"]').getAttribute("aria-label");
  const m = label?.match(/(\d+) af (\d+) dele markeret/);
  if (!m) throw new Error(`expected a FractionBarDiagram aria-label, got: ${label}`);
  const [, shaded, denominator] = m;
  await page.getByPlaceholder("tæller").fill(shaded);
  await page.getByPlaceholder("nævner").fill(denominator);
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

test("a curated sequence with only some of its families approved falls back to one consistent family for every slot, never a per-slot mix", async ({
  page,
}) => {
  await signUpTestUser(page, "fraction-curated-seq-partial-e2e");
  await page.goto(await exploreUrl("HF-MAT-C-02-01"));

  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await expect(lastStep).toBeVisible();
  await lastStep.click();
  await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();

  for (let i = 1; i <= 8; i++) {
    await expect(page.getByText(`Spørgsmål ${i} af 8`)).toBeVisible();
    await answerVisualizeAndRejectComplement(page);
    if (i < 8) await page.getByRole("button", { name: "Næste opgave", exact: true }).click();
  }

  await expect(page.getByText("Du nåede målet: 8 opgaver gennemført.")).toBeVisible();
});
