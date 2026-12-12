import { test } from "node:test";
import assert from "node:assert/strict";
import { gradeAnswerField, type AnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";

void test("rational: exact fraction comparison, any equivalent form", () => {
  const field: AnswerField = { kind: "rational", numerator: -5, denominator: 1 };
  assert.equal(gradeAnswerField(field, "-5").correct, true);
  assert.equal(gradeAnswerField(field, "-10/2").correct, true);
  assert.equal(gradeAnswerField(field, "-5,0").correct, true);
  assert.equal(gradeAnswerField(field, "5").correct, false);
  assert.equal(gradeAnswerField(field, "not a number").correct, false);
});

void test("decimal: within tolerance, including the half-ULP rounding allowance", () => {
  const field: AnswerField = { kind: "decimal", expected: 3.14, decimalPlaces: 2, absoluteTolerance: 1e-9 };
  assert.equal(gradeAnswerField(field, 3.14).correct, true);
  assert.equal(gradeAnswerField(field, "3,14").correct, true);
  assert.equal(gradeAnswerField(field, 3.2).correct, false);
});

void test("decimal: non-strict (approximate-answer) grading still rejects a garbage tail outright, instead of silently truncating to parseFloat's valid numeric prefix (2026-12-12 independent-audit finding: \"20abc\" and \"20/7\" both graded correct against an expected 20)", () => {
  const field: AnswerField = { kind: "decimal", expected: 20, decimalPlaces: 0, absoluteTolerance: 0 };
  assert.equal(gradeAnswerField(field, "20").correct, true, "a genuinely well-formed submission must still be accepted");
  assert.equal(gradeAnswerField(field, "20abc").correct, false, "a garbage tail must not be silently truncated away");
  assert.equal(gradeAnswerField(field, "20/7").correct, false, "a fraction-looking string must not be truncated to its numeric prefix");
  assert.equal(gradeAnswerField(field, "").correct, false, "empty input must not be accepted");
  // Legitimate Danish decimal notation, and the usual approximate-answer
  // tolerance, must both keep working exactly as before.
  const toleranceField: AnswerField = { kind: "decimal", expected: 3.14, decimalPlaces: 2, absoluteTolerance: 1e-9 };
  assert.equal(gradeAnswerField(toleranceField, "3,14").correct, true);
  assert.equal(gradeAnswerField(toleranceField, "-3,14").correct, false, "wrong value, not malformed — must stay a normal incorrect, not an error");
});

void test("decimal: strictPrecision — the reusable rounding/precision contract (subscription-based QA directive §2's own worked example: \"Afrund 4,461 til 2 decimaler\")", () => {
  const field: AnswerField = { kind: "decimal", expected: 4.46, decimalPlaces: 2, absoluteTolerance: 0, strictPrecision: true };
  assert.equal(gradeAnswerField(field, "4,46").correct, true, "the correctly-rounded answer must be accepted");
  assert.equal(gradeAnswerField(field, "4,461").correct, false, "an UNROUNDED answer must be rejected even though it's numerically close");
  assert.equal(gradeAnswerField(field, "4,464").correct, false, "same: numerically close to the rounded value is not the same as BEING the rounded value");
  assert.equal(gradeAnswerField(field, "4,46abc").correct, false, "a garbage tail must not be silently truncated away (parseFloat would do exactly that)");
  assert.equal(gradeAnswerField(field, "4,460").correct, true, "a trailing zero adds no precision — must still be accepted");
  assert.equal(gradeAnswerField(field, 4.46).correct, true, "a plain number (not just a string) must also work");
  assert.equal(gradeAnswerField(field, "").correct, false, "empty input must not be accepted");
});

void test("decimal: strictPrecision — rounding carries across digits at the half-up boundary", () => {
  // The manuscript's own example: 2,995 afrundet til 2 decimaler = 3,00 —
  // the EXACT unrounded value must still be rejected (it's not the
  // rounded answer, it's the input), while the correctly-carried result
  // is accepted.
  const field: AnswerField = { kind: "decimal", expected: 3.0, decimalPlaces: 2, absoluteTolerance: 0, strictPrecision: true };
  assert.equal(gradeAnswerField(field, "3,00").correct, true);
  assert.equal(gradeAnswerField(field, "3").correct, true, "trailing zeros are not required, just not extra precision");
  assert.equal(gradeAnswerField(field, "2,995").correct, false, "the unrounded input itself must not be accepted as if it were the rounded answer");
  assert.equal(gradeAnswerField(field, "2,99").correct, false, "rounded the wrong way");
});

void test("rational/decimal: a right-magnitude-wrong-sign answer gets a specific misconception message, not the generic 'wrong' outcome", () => {
  const rationalField: AnswerField = { kind: "rational", numerator: -1, denominator: 8 };
  const signFlipped = gradeAnswerField(rationalField, "1/8");
  assert.equal(signFlipped.correct, false);
  assert.match(signFlipped.reason ?? "", /fortegn/i);
  assert.equal(gradeAnswerField(rationalField, "-1/8").correct, true);

  const decimalField: AnswerField = { kind: "decimal", expected: -9, decimalPlaces: 0, absoluteTolerance: 0 };
  const signFlippedDecimal = gradeAnswerField(decimalField, 9);
  assert.equal(signFlippedDecimal.correct, false);
  assert.match(signFlippedDecimal.reason ?? "", /fortegn/i);

  // A genuinely wrong magnitude must NOT be mistaken for a sign-flip.
  const unrelatedWrong = gradeAnswerField(rationalField, "3/8");
  assert.equal(unrelatedWrong.correct, false);
  assert.equal(unrelatedWrong.reason, undefined);
});

void test("equation: validates the specific stage, not just an equivalent solution", () => {
  // From the supplied package, HF-MAT-C-05-06-independent-03: solving
  // 2x-9=1, the required intermediate stage is "2*x = 10".
  const field: AnswerField = { kind: "equation", lhs: "2*x", rhs: "10", allowSideSwap: true };
  assert.equal(gradeAnswerField(field, "2*x=10").correct, true);
  assert.equal(gradeAnswerField(field, "2x=10").correct, true, "2x and 2*x parse the same");
  assert.equal(gradeAnswerField(field, "10=2*x").correct, true, "side swap allowed");
  assert.equal(gradeAnswerField(field, "x=5").correct, false, "right final answer, wrong stage");
  assert.equal(gradeAnswerField(field, "2*x=11").correct, false);
  assert.equal(gradeAnswerField(field, "not an equation").correct, false);
});

void test("equation: side swap can be disallowed when a task requires order", () => {
  const field: AnswerField = { kind: "equation", lhs: "x", rhs: "5", allowSideSwap: false };
  assert.equal(gradeAnswerField(field, "x=5").correct, true);
  assert.equal(gradeAnswerField(field, "5=x").correct, false);
});

void test("expression: symbolic equivalence, not string equality", () => {
  const field: AnswerField = { kind: "expression", expected: "2*x+4" };
  assert.equal(gradeAnswerField(field, "4+2*x").correct, true);
  assert.equal(gradeAnswerField(field, "2*(x+2)").correct, true);
  assert.equal(gradeAnswerField(field, "2*x+5").correct, false);
});

void test("expression: variables beyond the old x/y/a/b/c/d whitelist are detected", () => {
  // Real bug: HF-MAT-C-03-xx content package fields use A (area), K
  // (principal), r, s, t, v — the previous hardcoded variable list left
  // these unsubstituted, so no student answer could ever grade correct.
  const field: AnswerField = { kind: "expression", expected: "A^2" };
  assert.equal(gradeAnswerField(field, "A*A").correct, true);
  assert.equal(gradeAnswerField(field, "A^3").correct, false);
});

void test("equation: variables beyond the old whitelist work the same way", () => {
  // Mirrors the package's own exponential-growth stage fields, e.g.
  // "(11/10)**t = 2" (imported with ** normalized to ^).
  const field: AnswerField = { kind: "equation", lhs: "(11/10)^t", rhs: "2", allowSideSwap: true };
  assert.equal(gradeAnswerField(field, "(11/10)^t=2").correct, true);
  assert.equal(gradeAnswerField(field, "2=(11/10)^t").correct, true, "side swap allowed");
  assert.equal(gradeAnswerField(field, "(11/10)^t=3").correct, false);
});

void test("equation/expression: two genuinely independent variables are each sampled at a DIFFERENT value, not collapsed to the same number", () => {
  // Real bug, found while building the chapter 06 formula-rearrangement
  // families: substituting the SAME sample value for every variable
  // (the previous behavior) sent h=A/b's A and b to the identical
  // number at every sample point, including 0 at the first one — a
  // division by zero that silently failed even the EXACT correct
  // answer, for ANY two-or-more-variable formula with a variable in a
  // denominator.
  const divisionField: AnswerField = { kind: "equation", lhs: "h", rhs: "A/b", allowSideSwap: true };
  assert.equal(gradeAnswerField(divisionField, "h=A/b").correct, true, "the exact correct answer, against itself, must grade correct");
  assert.equal(gradeAnswerField(divisionField, "h=A*(1/b)").correct, true);
  assert.equal(gradeAnswerField(divisionField, "h=A*b").correct, false);

  // The same same-value-per-variable scheme could also produce a FALSE
  // POSITIVE: two expressions that only happen to agree when every
  // variable is forced equal (A+b and 2A, say) must NOT be accepted —
  // a real correctness risk for any future multi-variable family, not
  // just a crash.
  const sumField: AnswerField = { kind: "expression", expected: "2*A" };
  assert.equal(gradeAnswerField(sumField, "A+b").correct, false, "A+b must not be mistaken for 2A just because A and b were sampled at the same value");
});

void test("expression: a sample point landing exactly on a domain exclusion (division by zero) does not fail an otherwise-correct answer", () => {
  // Critical validation audit section 6: "numerical sampling alone must
  // not be treated as proof of symbolic equivalence... handle division
  // by zero." x=1 is one of the fixed sample points AND the expression's
  // own singularity — before this fix, hitting ~oo there failed the
  // WHOLE check even for the exact correct answer submitted against
  // itself. Confirmed empirically: this specific point now evaluates to
  // a non-finite value and is skipped, while the other 7 sample points
  // still agree, so the comparison correctly reaches "equivalent".
  const field: AnswerField = { kind: "expression", expected: "1/(x-1)" };
  const outcome = gradeAnswerField(field, "1/(x-1)");
  assert.equal(outcome.correct, true, "the exact correct answer must grade correct even though one fixed sample point is its own singularity");
  assert.equal(outcome.needsHumanReview, undefined);
});

void test("expression: too many domain-excluded sample points returns an honest uncertain result instead of guessing", () => {
  // When fewer than MIN_SUCCESSFUL_SAMPLES points evaluate to anything
  // meaningful (here: 5 of the 8 fixed sample points are this
  // expression's own singularities, confirmed empirically), the
  // validator must not confidently grade either way — it should surface
  // needsHumanReview, the same honest signal a rubric field already
  // uses, rather than silently defaulting to correct or incorrect.
  const field: AnswerField = { kind: "expression", expected: "1/(x*(x-1)*(x-2)*(x+1)*(x-3))" };
  const outcome = gradeAnswerField(field, "1/(x*(x-1)*(x-2)*(x+1)*(x-3))");
  assert.equal(outcome.correct, false, "an uncertain result must never be reported as correct");
  assert.equal(outcome.needsHumanReview, true, "insufficient evidence must be flagged honestly, not silently graded wrong either");
});

void test("categorical: case-insensitive, accepts any listed alternative", () => {
  const field: AnswerField = { kind: "categorical", accepted: ["Z", "ja"], caseInsensitive: true };
  assert.equal(gradeAnswerField(field, "z").correct, true);
  assert.equal(gradeAnswerField(field, "JA").correct, true);
  assert.equal(gradeAnswerField(field, "N").correct, false);
});

void test("ordered_list: every position must match, in order", () => {
  const field: AnswerField = {
    kind: "ordered_list",
    expected: [
      { kind: "categorical", accepted: ["N"], caseInsensitive: true },
      { kind: "categorical", accepted: ["Z"], caseInsensitive: true },
    ],
  };
  assert.equal(gradeAnswerField(field, ["N", "Z"]).correct, true);
  assert.equal(gradeAnswerField(field, ["Z", "N"]).correct, false, "wrong order");
  assert.equal(gradeAnswerField(field, ["N"]).correct, false, "wrong length");
});

void test("unordered_set: same elements regardless of order, each used once", () => {
  const field: AnswerField = {
    kind: "unordered_set",
    expected: [
      { kind: "rational", numerator: 1, denominator: 2 },
      { kind: "rational", numerator: 1, denominator: 3 },
    ],
  };
  assert.equal(gradeAnswerField(field, ["1/3", "1/2"]).correct, true, "order doesn't matter");
  assert.equal(gradeAnswerField(field, ["1/2", "1/2"]).correct, false, "each expected element used once");
});

void test("rubric: never auto-graded, always flagged for human review", () => {
  const field: AnswerField = { kind: "rubric" };
  const outcome = gradeAnswerField(field, "any student text, even a seemingly perfect proof");
  assert.equal(outcome.correct, false);
  assert.equal(outcome.needsHumanReview, true);
});
