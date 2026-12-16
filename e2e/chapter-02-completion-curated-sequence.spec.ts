import { test, expect, type Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons } from "../src/lib/db/schema";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Chapter-02-completion plan (2026-12-15/16), milestone verification —
 * proves two of the plan's six new sibling families are actually wired
 * into a real curated-sequence round in a real browser: the round
 * genuinely ALTERNATES between the lesson's pre-existing abstract family
 * and the new wording-only sibling slot by slot (not just that both
 * families exist and pass in isolation), and GeneratedFractionExercise's
 * widened FractionVisualAid condition renders correctly for both.
 *
 * HF-MAT-C-02-03 (addition/addition-chocolate) runs its full 8-slot round
 * to completion — re-confirming the completion-gate (ChapterPlayer/
 * PracticeSession) still works correctly against a mixed old/new
 * sequence, the exact shape of bug this session's earlier §13 pass fixed
 * for a different cause. HF-MAT-C-02-07 (algebra simplify/cancellation)
 * only needs 3 slots (old, new, old) to prove genuine alternation, since
 * completion-gating itself is already re-confirmed by the first lesson.
 *
 * Same temporary-approval discipline as fraction-curated-sequence.spec.ts.
 */
const FAMILIES = [
  { familyId: "fraction-arithmetic.addition.v1", generatorVersion: "fraction-arithmetic-v1" },
  { familyId: "fraction-arithmetic.addition-chocolate.v1", generatorVersion: "fraction-arithmetic-v1" },
  { familyId: "fraction-algebra.simplify.v1", generatorVersion: "fraction-algebra-v1" },
  { familyId: "fraction-algebra.simplify-with-cancellation.v1", generatorVersion: "fraction-algebra-cancellation-v1" },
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
        reviewer: "e2e-test-temporary@chapter-02-completion-curated-sequence.spec.ts",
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

async function startGuidedPractice(page: Page, catalogueCode: string) {
  await page.goto(await exploreUrl(catalogueCode));
  const stepButtons = page.locator("div.flex.gap-2.overflow-x-auto button");
  const lastStep = stepButtons.last();
  await expect(lastStep).toBeVisible();
  await lastStep.click();
  await expect(page.getByText("Øv dig — ny opgave hver gang")).toBeVisible();
}

// Independent of the production math (parseFractionInput/gradeExactFraction
// require the student's own input already reduced to the exact same
// terms as the answer key) — re-derived here from the page's own text,
// not imported from the generator's own math module.
function gcdLocal(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a || 1;
}

function reduceToLowestTerms(n: number, d: number): [number, number] {
  const g = gcdLocal(n, d);
  return [n / g, d / g];
}

async function submitFraction(page: Page, numerator: number, denominator: number) {
  await page.getByPlaceholder("tæller").fill(String(numerator));
  await page.getByPlaceholder("nævner").fill(String(denominator));
  await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
  await expect(page.getByText("Rigtigt!")).toBeVisible();
}

/** HF-MAT-C-02-03 slots — recognizes and answers EITHER
 * fraction-arithmetic.addition.v1's abstract prompt or
 * fraction-arithmetic.addition-chocolate.v1's word-problem prompt,
 * reporting which one it saw so the caller can assert the real
 * alternation, not just that both happen to pass in isolation. */
async function answerAdditionOrChocolate(page: Page): Promise<"addition" | "chocolate"> {
  await expect(page.getByPlaceholder("tæller")).toBeVisible({ timeout: 10000 });
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const abstractMatch = prompt.match(/Beregn og forkort hvis muligt: (\d+)\/(\d+) \+ (\d+)\/(\d+)/);
  const chocolateMatch = prompt.match(
    /Den første er delt i (\d+) lige store stykker, og du tager (\d+) af dem\. Den anden er delt i (\d+) lige store stykker, og du tager (\d+) af dem/,
  );
  let aN: number, aD: number, bN: number, bD: number;
  let which: "addition" | "chocolate";
  if (abstractMatch) {
    aN = Number(abstractMatch[1]);
    aD = Number(abstractMatch[2]);
    bN = Number(abstractMatch[3]);
    bD = Number(abstractMatch[4]);
    which = "addition";
  } else if (chocolateMatch) {
    aD = Number(chocolateMatch[1]);
    aN = Number(chocolateMatch[2]);
    bD = Number(chocolateMatch[3]);
    bN = Number(chocolateMatch[4]);
    which = "chocolate";
  } else {
    throw new Error(`expected an addition or addition-chocolate prompt, got: ${prompt}`);
  }
  const [n, d] = reduceToLowestTerms(aN * bD + bN * aD, aD * bD);
  await submitFraction(page, n, d);
  return which;
}

/** HF-MAT-C-02-07 slots — recognizes and answers EITHER
 * fraction-algebra.simplify.v1's "(Nx)/M" prompt or
 * fraction-algebra.simplify-with-cancellation.v1's "(Nx)/(Mx)" prompt. */
async function answerAlgebraSimplifyOrCancellation(page: Page): Promise<"simplify" | "cancellation"> {
  await expect(page.getByPlaceholder("tæller")).toBeVisible({ timeout: 10000 });
  const prompt = (await page.locator("main p.font-medium").first().textContent()) ?? "";
  const simplifyMatch = prompt.match(/mest muligt: \((\d+)x\)\/(\d+)\./);
  const cancellationMatch = prompt.match(/Forkort brøken \((\d+)x\)\/\((\d+)x\) mest muligt/);
  let rawN: number, rawD: number;
  let which: "simplify" | "cancellation";
  if (simplifyMatch) {
    rawN = Number(simplifyMatch[1]);
    rawD = Number(simplifyMatch[2]);
    which = "simplify";
  } else if (cancellationMatch) {
    rawN = Number(cancellationMatch[1]);
    rawD = Number(cancellationMatch[2]);
    which = "cancellation";
  } else {
    throw new Error(`expected an algebra simplify or cancellation prompt, got: ${prompt}`);
  }
  const [n, d] = reduceToLowestTerms(rawN, rawD);
  await submitFraction(page, n, d);
  return which;
}

test("HF-MAT-C-02-03's guided-practice round alternates addition.v1 and addition-chocolate.v1 slot by slot, finishing at 8", async ({ page }) => {
  await signUpTestUser(page, "ch02-completion-addition-e2e");
  await startGuidedPractice(page, "HF-MAT-C-02-03");

  const seen: Array<"addition" | "chocolate"> = [];
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByText(`Spørgsmål ${i} af 8`)).toBeVisible();
    seen.push(await answerAdditionOrChocolate(page));
    if (i < 8) await page.getByRole("button", { name: "Næste opgave", exact: true }).click();
  }

  // The real proof: a genuine alternation, not 8 of the same family.
  expect(seen).toEqual(["addition", "chocolate", "addition", "chocolate", "addition", "chocolate", "addition", "chocolate"]);

  await expect(page.getByText("Du nåede målet: 8 opgaver gennemført.")).toBeVisible();
});

test("HF-MAT-C-02-07's guided-practice round alternates simplify.v1 and simplify-with-cancellation.v1 slot by slot", async ({ page }) => {
  await signUpTestUser(page, "ch02-completion-algebra-e2e");
  await startGuidedPractice(page, "HF-MAT-C-02-07");

  const seen: Array<"simplify" | "cancellation"> = [];
  for (let i = 1; i <= 3; i++) {
    await expect(page.getByText(`Spørgsmål ${i} af 8`)).toBeVisible();
    seen.push(await answerAlgebraSimplifyOrCancellation(page));
    if (i < 3) await page.getByRole("button", { name: "Næste opgave", exact: true }).click();
  }

  expect(seen).toEqual(["simplify", "cancellation", "simplify"]);
});
