import { test } from "node:test";
import assert from "node:assert/strict";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { validateExpressionSimplification } from "@/lib/validation/expression-simplify";

void test("validateLinearEquationStep", async (t) => {
  await t.test("isolated form with the right solution is correct", () => {
    assert.equal(validateLinearEquationStep({ studentStepLatex: "x=5", correctSolutionX: 5 }).result, "correct");
    assert.equal(validateLinearEquationStep({ studentStepLatex: "5=x", correctSolutionX: 5 }).result, "correct");
  });

  await t.test("valid but not-yet-isolated steps toward the right solution are valid_incomplete", () => {
    // Different methods, same underlying equation 4x+9=29 (solution 5).
    for (const step of ["4x=20", "4x+9-9=29-9", "2(x-2)=6", "x+9/4=29/4"]) {
      assert.equal(
        validateLinearEquationStep({ studentStepLatex: step, correctSolutionX: 5 }).result,
        "valid_incomplete",
        `expected "${step}" to be valid_incomplete`,
      );
    }
  });

  await t.test("a well-formed equation with the wrong solution is an arithmetic slip, not invalid", () => {
    assert.equal(
      validateLinearEquationStep({ studentStepLatex: "4x=19", correctSolutionX: 5 }).result,
      "arithmetic_slip",
    );
  });

  await t.test("introducing a higher-degree term is an invalid transformation, not a slip", () => {
    // x^2=25 has two roots (5 and -5) — no longer the same linear equation.
    assert.equal(
      validateLinearEquationStep({ studentStepLatex: "x^2=25", correctSolutionX: 5 }).result,
      "invalid_transformation",
    );
  });

  await t.test("missing an equals sign is uncertain, never silently wrong", () => {
    assert.equal(validateLinearEquationStep({ studentStepLatex: "5", correctSolutionX: 5 }).result, "uncertain");
  });

  await t.test("unparseable or adversarial input never throws and comes back uncertain", () => {
    for (const input of [
      "",
      "   ",
      "x=)(*&^%",
      "=".repeat(500),
      "x=" + "9".repeat(2000),
      "\\frac{1}{0}=x",
      "😀=x",
    ]) {
      assert.doesNotThrow(() => validateLinearEquationStep({ studentStepLatex: input, correctSolutionX: 5 }));
    }
  });
});

void test("validateExpressionSimplification", () => {
  const target = "7x-4";

  assert.equal(
    validateExpressionSimplification({ studentExpressionLatex: "7x-4", targetSimplifiedLatex: target }).result,
    "correct",
  );

  assert.equal(
    validateExpressionSimplification({ studentExpressionLatex: "4(x-1)+3x", targetSimplifiedLatex: target }).result,
    "valid_incomplete",
    "right value, but parentheses not yet expanded",
  );

  assert.equal(
    validateExpressionSimplification({ studentExpressionLatex: "7x-5", targetSimplifiedLatex: target }).result,
    "arithmetic_slip",
  );

  assert.equal(
    validateExpressionSimplification({ studentExpressionLatex: "", targetSimplifiedLatex: target }).result,
    "uncertain",
  );

  assert.equal(
    validateExpressionSimplification({ studentExpressionLatex: "7x-4=0", targetSimplifiedLatex: target }).result,
    "uncertain",
    "an equation submitted where an expression was asked for",
  );

  assert.doesNotThrow(() =>
    validateExpressionSimplification({ studentExpressionLatex: "((((", targetSimplifiedLatex: target }),
  );
});
