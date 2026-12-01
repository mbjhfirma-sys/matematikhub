import { test, expect } from "@playwright/test";
import { and, eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, skills, users } from "../src/lib/db/schema";
import { skillEvidence } from "../src/lib/db/schema/evidence";
import { exerciseFamilyApprovals } from "../src/lib/db/schema/exercise-generation";
import { getFamilyApprovalStatus } from "../src/lib/exercise-generation/family-approval";
import { signUpTestUser } from "./helpers";

/**
 * Real-browser coverage for the intelligent feedback engine (master
 * prompt's "connect the existing mathematical generation, validation,
 * misconception detection, illustration and teaching systems" directive):
 * two consecutive wrong answers trigger the deterministic misconception
 * label + a real, parameter-driven illustration; a correct answer
 * afterward offers a fresh follow-up instance of the same family. The
 * third vertical-slice domain (linear equations) is covered inside
 * `generated-equation.spec.ts` instead, since that file already owns
 * `linear-equation.two-step.v1`'s approval lifecycle — not duplicated
 * here to avoid two specs racing the same family's approval row.
 *
 * Only ONE test below actually clicks "Få en personlig forklaring" (a
 * real, billed Anthropic call) — per master prompt §19, repeated paid
 * calls during routine test runs are avoided; the deterministic
 * misconception/illustration/retry loop is exercised in every test, the
 * AI step only once.
 */
const FAMILIES = [
  { familyId: "percentage-calculate.of-quantity.v1", generatorVersion: "percentage-calculate-of-quantity-v1" },
  { familyId: "fraction-arithmetic.addition.v1", generatorVersion: "fraction-arithmetic-v1" },
  { familyId: "interest-formula.capital-growth.v1", generatorVersion: "interest-formula-capital-growth-v1" },
  // The prerequisite target for percentage-calculate.of-quantity.v1's own
  // redirect rule — approved here too, so the full adaptive-learning
  // journey test below can actually see the detour offer (it only
  // appears once the prerequisite family is itself approved).
  { familyId: "percentage-basics.convert.v1", generatorVersion: "percentage-basics-convert-v1" },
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
        reviewer: "e2e-test-temporary@generated-remediation.spec.ts",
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

async function lessonUrl(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found`);
  return `/lessons/${lesson.id}/practice-dynamic`;
}

function parseKr(text: string): number {
  return Number(text.replace(/\./g, "").replace(",", "."));
}

/** Directive G item 6: "verify that prerequisite practice does not
 * incorrectly advance unrelated lesson completion or mastery" — reads
 * the real skill_evidence row directly, not inferred from the UI. */
async function skillEvidenceFor(email: string, catalogueCode: string) {
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!user || !lesson) return null;
  const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) return null;
  const [evidence] = await db
    .select({ state: skillEvidence.state, hintUsedFlag: skillEvidence.hintUsedFlag })
    .from(skillEvidence)
    .where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id)))
    .limit(1);
  return evidence ?? null;
}

test.describe("intelligent feedback engine — real-browser checks", () => {
  test("percentage-calculate.of-quantity.v1: two wrong attempts trigger the illustration and misconception label; a personalized explanation and a fresh follow-up both work", async ({
    page,
  }) => {
    await signUpTestUser(page, "pct-remediation-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-07-02"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const prompt = (await promptLocator.textContent()) ?? "";

    let percent: number | undefined;
    let baseAmount: number | undefined;
    let isCount = false;
    const patterns: Array<[RegExp, boolean]> = [
      [/En jakke koster ([\d.,]+) kr\. Der er (\d+) % rabat/, false],
      [/En løn på ([\d.,]+) kr\. om måneden skal stige med (\d+) %/, false],
      [/Der går (\d+) elever på skolen\. (\d+) % af dem cykler/, true],
      [/En by har (\d+) indbyggere\. (\d+) % af indbyggerne er under 18 år/, true],
    ];
    for (const [re, count] of patterns) {
      const m = prompt.match(re);
      if (m) {
        baseAmount = count ? Number(m[1]) : parseKr(m[1]);
        percent = Number(m[2]);
        isCount = count;
        break;
      }
    }
    if (percent === undefined || baseAmount === undefined) throw new Error(`could not parse prompt: ${prompt}`);

    // The "forgot to divide by 100" mistake — matches the real hook in
    // percentage-calculate.ts's buildMisconceptionFeedbackDa exactly.
    const forgotToDivide = percent * baseAmount;

    await page.getByPlaceholder("Dit svar").fill(String(forgotToDivide));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    // The family's own buildMisconceptionFeedbackDa hook fires inline from
    // the very first wrong attempt (unchanged existing behavior — only the
    // escalated RemediationPanel below is gated to the second attempt).
    await expect(page.getByText(/divider med 100/).first()).toBeVisible();
    await expect(page.getByText("Få en personlig forklaring")).not.toBeVisible();

    await page.getByPlaceholder("Dit svar").fill(String(forgotToDivide));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();

    // Second consecutive wrong attempt: the RemediationPanel escalates —
    // the real percentage-grid illustration (built from the ACTUAL
    // percent/baseAmount of this instance) is now shown too.
    await expect(page.getByText(`${percent} % (det opgaven spørger om)`)).toBeVisible();
    await expect(page.getByText(/Dit svar svarer til ca\./)).toBeVisible();

    await page.getByRole("button", { name: "Få en personlig forklaring" }).click();
    await expect(page.getByText("Henter forklaring…")).toBeVisible();
    await expect(page.getByText("Henter forklaring…")).not.toBeVisible({ timeout: 15000 });
    // Either a real AI paragraph or the documented fallback — either way,
    // SOME non-empty guidance must now be visible where the button was.
    const explanationBoxes = page.locator("p.bg-blue-50");
    await expect(explanationBoxes.first()).toBeVisible();
    await expect(explanationBoxes.first()).not.toHaveText("");

    // Directive F item 1: asking again must use a DIFFERENT strategy, not
    // re-paraphrase the same explanation — the button's own label changes
    // to say so, and the server-picked strategy is shown with the new
    // paragraph (never on the very first one, by design).
    await expect(page.getByRole("button", { name: "Prøv en anden forklaring" })).toBeVisible();
    await page.getByRole("button", { name: "Prøv en anden forklaring" }).click();
    await expect(page.getByText("Henter forklaring…")).not.toBeVisible({ timeout: 15000 });
    await expect(explanationBoxes).toHaveCount(2);
    await expect(explanationBoxes.nth(1).locator("span.uppercase")).toBeVisible();

    const expected = (percent / 100) * baseAmount;
    await page.getByPlaceholder("Dit svar").fill(isCount ? String(expected) : expected.toFixed(2));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });

    // A fresh follow-up instance is offered because remediation occurred.
    const followUp = page.getByRole("button", { name: /Prøv en ny, lignende opgave/ });
    await expect(followUp).toBeVisible();
    await followUp.click();
    await expect(page.getByPlaceholder("Dit svar")).toBeVisible({ timeout: 10000 });
    await expect(page.getByText("Rigtigt!")).not.toBeVisible();
  });

  test("fraction-arithmetic.addition.v1: two wrong attempts trigger remediation, with the common-denominator illustration shown exactly when the denominators actually differ", async ({
    page,
  }) => {
    await signUpTestUser(page, "fraction-remediation-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-02-03"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const prompt = (await promptLocator.textContent()) ?? "";
    const m = prompt.match(/Beregn og forkort hvis muligt:\s*(\d+)\/(\d+)\s*\+\s*(\d+)\/(\d+)/);
    if (!m) throw new Error(`could not parse prompt: ${prompt}`);
    const aN = Number(m[1]);
    const aD = Number(m[2]);
    const bN = Number(m[3]);
    const bD = Number(m[4]);

    const sameDenominator = aD === bD;
    // When denominators differ, submitting the "add straight across"
    // value is both wrong AND the specific pattern the family's own
    // buildMisconceptionFeedbackDa hook recognizes. When they already
    // match, that same value is actually correct (adding across IS the
    // right method), so a genuinely wrong value is used instead — the
    // remediation escalation must still work, just with the generic
    // "uncertain" label and no illustration (there's no common-
    // denominator mistake possible by construction).
    const wrongNumerator = sameDenominator ? aN + bN + 1 : aN + bN;
    const wrongDenominator = sameDenominator ? aD : aD + bD;

    for (let attempt = 0; attempt < 2; attempt++) {
      await page.getByLabel("Tæller").fill(String(wrongNumerator));
      await page.getByLabel("Nævner").fill(String(wrongDenominator));
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    }

    if (sameDenominator) {
      await expect(page.getByText(/Det er endnu ikke sikkert hvorfor svaret er forkert/)).toBeVisible();
      await expect(page.getByText(/har forskellige nævnere/)).not.toBeVisible();
    } else {
      await expect(page.getByText(/lagt tællere og nævnere sammen hver for sig/)).toBeVisible();
      await expect(page.getByText(/har forskellige nævnere/)).toBeVisible();
    }
  });

  test("interest-formula.capital-growth.v1: two 'simpel rente' wrong answers trigger the simple-vs-compound bar illustration", async ({ page }) => {
    await signUpTestUser(page, "interest-remediation-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-08-03"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const prompt = (await promptLocator.textContent()) ?? "";
    const m = prompt.match(/Du sætter ([\d.,]+) kr\. i banken til en rente på (\d+) % pr\. år\. Hvor stor er (.+?) efter (\d+) år\?/);
    if (!m) throw new Error(`could not parse prompt: ${prompt}`);
    const K0 = parseKr(m[1]);
    const percent = Number(m[2]);
    const isInterestGained = m[3].includes("rentegevinst");
    const n = Number(m[4]);

    const r = percent / 100;
    const simpleGained = Math.round(K0 * r * n * 100) / 100;
    const simpleFinal = Math.round((K0 + simpleGained) * 100) / 100;
    const simpleValue = isInterestGained ? simpleGained : simpleFinal;

    for (let attempt = 0; attempt < 2; attempt++) {
      await page.getByPlaceholder("Dit svar").fill(String(simpleValue));
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    }

    await expect(page.getByText(/SIMPEL rente/)).toBeVisible();
    await expect(page.getByText("rentes rente").first()).toBeVisible();
    await expect(page.getByText("simpel rente").first()).toBeVisible();
    await expect(page.getByText(new RegExp(`Efter ${n} år er forskellen`))).toBeVisible();
  });

  test("the full adaptive-learning journey: wrong -> misconception -> illustration -> prerequisite detour -> independent success -> return -> fresh assessment", async ({
    page,
  }) => {
    const email = await signUpTestUser(page, "adaptive-journey-e2e");
    await page.goto(await lessonUrl("HF-MAT-C-07-02"));

    const promptLocator = page.locator("main p.font-medium").first();
    await expect(promptLocator).toBeVisible({ timeout: 15000 });
    const prompt = (await promptLocator.textContent()) ?? "";

    let percent: number | undefined;
    let baseAmount: number | undefined;
    let isCount = false;
    const patterns: Array<[RegExp, boolean]> = [
      [/En jakke koster ([\d.,]+) kr\. Der er (\d+) % rabat/, false],
      [/En løn på ([\d.,]+) kr\. om måneden skal stige med (\d+) %/, false],
      [/Der går (\d+) elever på skolen\. (\d+) % af dem cykler/, true],
      [/En by har (\d+) indbyggere\. (\d+) % af indbyggerne er under 18 år/, true],
    ];
    for (const [re, count] of patterns) {
      const m = prompt.match(re);
      if (m) {
        baseAmount = count ? Number(m[1]) : parseKr(m[1]);
        percent = Number(m[2]);
        isCount = count;
        break;
      }
    }
    if (percent === undefined || baseAmount === undefined) throw new Error(`could not parse prompt: ${prompt}`);

    // Incorrect answer (x2) -> misconception detection -> illustration.
    const forgotToDivide = percent * baseAmount;
    for (let attempt = 0; attempt < 2; attempt++) {
      await page.getByPlaceholder("Dit svar").fill(String(forgotToDivide));
      await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    }
    await expect(page.getByText(/divider med 100/)).toBeVisible();
    await expect(page.getByText(`${percent} % (det opgaven spørger om)`)).toBeVisible();

    // -> prerequisite exercise (the detour into percentage-basics.convert.v1).
    const detourButton = page.getByRole("button", { name: /Øv .* først/ });
    await expect(detourButton).toBeVisible();
    await detourButton.click();

    const detourPrompt = page.locator("div.border-blue-200 p.font-medium");
    await expect(detourPrompt).toBeVisible({ timeout: 10000 });
    const detourText = (await detourPrompt.textContent()) ?? "";
    const toDecimal = detourText.match(/^Skriv (\d+) % som decimaltal\.$/);
    const toPercent = detourText.match(/^Skriv decimaltallet ([\d,]+) som procent\.$/);
    let detourAnswer: string;
    if (toDecimal) {
      detourAnswer = (Number(toDecimal[1]) / 100).toFixed(2).replace(".", ",");
    } else if (toPercent) {
      detourAnswer = String(Math.round(Number(toPercent[1].replace(",", ".")) * 100));
    } else {
      throw new Error(`could not parse prerequisite detour prompt: ${detourText}`);
    }

    // -> independent success (answered correctly on the first attempt).
    const detourInputs = page.locator("div.border-blue-200 input[placeholder='Dit svar']");
    await detourInputs.fill(detourAnswer);
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt! Tilbage til den oprindelige opgave…")).toBeVisible();

    // -> return to the original learning objective (same instance, clean slate).
    await expect(page.getByText("Godt klaret på forudsætningen! Prøv den oprindelige opgave igen.")).toBeVisible();
    await expect(promptLocator).toHaveText(prompt);

    // -> fresh assessment: solve the ORIGINAL question correctly now, then
    // confirm a genuinely new instance is offered afterward.
    const expected = (percent / 100) * baseAmount;
    await page.getByPlaceholder("Dit svar").fill(isCount ? String(expected) : expected.toFixed(2));
    await page.getByRole("button", { name: "Tjek svar", exact: true }).click();
    await expect(page.getByText("Rigtigt!")).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("button", { name: /Prøv en ny, lignende opgave/ })).toBeVisible();

    // Directive G item 6: the original lesson's own skill and the
    // prerequisite's own skill must be two SEPARATE evidence rows, never
    // merged into one. `recordPractiseResult` itself can only ever reach
    // "demonstrated_supported" for practise-mode evidence (independent
    // mastery is reserved for the separate Demonstrate flow, untouched by
    // this work) — so the real, meaningful distinction between "needed
    // remediation" and "solved cleanly on the first try" is `hintUsedFlag`,
    // not `state`.
    const originalEvidence = await skillEvidenceFor(email, "HF-MAT-C-07-02");
    expect(originalEvidence?.state).toBe("demonstrated_supported");
    expect(originalEvidence?.hintUsedFlag).toBe(true);

    const prerequisiteEvidence = await skillEvidenceFor(email, "HF-MAT-C-07-01");
    expect(prerequisiteEvidence?.state).toBe("demonstrated_supported");
    expect(prerequisiteEvidence?.hintUsedFlag).toBe(false);
  });
});
