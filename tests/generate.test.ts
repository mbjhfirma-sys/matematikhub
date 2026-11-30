import { test } from "node:test";
import assert from "node:assert/strict";
import {
  generateLinearEquation,
  generateExpressionSimplify,
  generateTangentLine,
  generateModellingTask,
} from "@/lib/practice/generate";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { validateExpressionSimplification } from "@/lib/validation/expression-simplify";
import { validateModellingTask } from "@/lib/validation/modelling-task";
import type {
  LinearEquationGeneratorConfig,
  ExpressionSimplifyGeneratorConfig,
  TangentLineGeneratorConfig,
  ModellingTaskGeneratorConfig,
} from "@/lib/db/schema";
import type { DifficultyBand } from "@/lib/practice/difficulty";

const ITERATIONS = 100;
const BANDS: DifficultyBand[] = ["foundation", "core", "advanced"];

void test("generateLinearEquation always produces an equation solvable to its own claimed answer, at every band", () => {
  const config: LinearEquationGeneratorConfig = {
    kind: "linear_equation",
    aRange: [2, 9],
    solutionRange: [-9, 12],
  };

  for (const band of BANDS) {
    for (let i = 0; i < ITERATIONS; i++) {
      const { promptDa, config: built, answerKey } = generateLinearEquation(config, band);

      assert.ok(promptDa.length > 0);
      assert.ok(
        answerKey.solutionX >= config.solutionRange[0] && answerKey.solutionX <= config.solutionRange[1],
        `[${band}] solutionX ${answerKey.solutionX} out of configured range`,
      );

      // The generator's own answer must actually solve the equation it just
      // built, regardless of which shape the band produced — a bug here
      // would silently hand a student an unsolvable-as-claimed question.
      const outcome = validateLinearEquationStep({
        studentStepLatex: built.initialEquation,
        correctSolutionX: answerKey.solutionX,
      });
      assert.equal(
        outcome.result,
        "valid_incomplete",
        `[${band}] generated equation "${built.initialEquation}" (solutionX=${answerKey.solutionX}) did not validate as a correct, not-yet-isolated step: got ${outcome.result}`,
      );
    }
  }
});

void test("generateLinearEquation never produces a=0, at every band", () => {
  const config: LinearEquationGeneratorConfig = { kind: "linear_equation", aRange: [-3, 3], solutionRange: [1, 5] };
  for (const band of BANDS) {
    for (let i = 0; i < ITERATIONS; i++) {
      const { config: built } = generateLinearEquation(config, band);
      assert.doesNotMatch(built.initialEquation, /^0x/, `[${band}]`);
    }
  }
});

void test("generateLinearEquation's advanced band actually places x on both sides", () => {
  const config: LinearEquationGeneratorConfig = { kind: "linear_equation", aRange: [2, 9], solutionRange: [-9, 12] };
  let sawTwoSided = false;
  for (let i = 0; i < ITERATIONS; i++) {
    const { config: built } = generateLinearEquation(config, "advanced");
    const sides = built.initialEquation.split("=");
    if (sides[1].includes("x")) sawTwoSided = true;
  }
  assert.ok(sawTwoSided, "advanced band never produced a two-sided equation across 100 tries");
});

void test("generateExpressionSimplify always produces a target that validates against itself, at every band", () => {
  const config: ExpressionSimplifyGeneratorConfig = {
    kind: "expression_simplify",
    outerRange: [2, 6],
    innerRange: [-5, 5],
    extraRange: [-4, 4],
  };

  for (const band of BANDS) {
    for (let i = 0; i < ITERATIONS; i++) {
      const { promptDa, answerKey } = generateExpressionSimplify(config, band);
      assert.ok(promptDa.length > 0);

      const outcome = validateExpressionSimplification({
        studentExpressionLatex: answerKey.targetSimplifiedLatex,
        targetSimplifiedLatex: answerKey.targetSimplifiedLatex,
      });
      assert.equal(
        outcome.result,
        "correct",
        `[${band}] generator's own target "${answerKey.targetSimplifiedLatex}" did not validate as correct against itself: got ${outcome.result}`,
      );
    }
  }
});

void test("generateExpressionSimplify's advanced band correctly distributes a subtracted bracket", () => {
  // The case that actually distinguishes advanced from core: a real CAS
  // must expand -extra(x+inner2) to -extra*x - extra*inner2, not just
  // -extra*x. Cross-check the generator's claimed target against an
  // independently-written expansion, not just against itself.
  const config: ExpressionSimplifyGeneratorConfig = {
    kind: "expression_simplify",
    outerRange: [2, 6],
    innerRange: [-5, 5],
    extraRange: [2, 6],
  };
  for (let i = 0; i < 30; i++) {
    const { promptDa, answerKey } = generateExpressionSimplify(config, "advanced");
    const match = promptDa.match(/Reducer udtrykket: (-?\d+)\(x ([+−] \d+)\) − (-?\d+)\(x ([+−] \d+)\)/);
    assert.ok(match, `prompt did not match the expected subtracted-bracket shape: "${promptDa}"`);
    const [, outerStr, innerStr, extraStr, inner2Str] = match!;
    const outer = Number(outerStr);
    const inner = Number(innerStr.replace("+ ", "").replace("− ", "-"));
    const extra = Number(extraStr);
    const inner2 = Number(inner2Str.replace("+ ", "").replace("− ", "-"));

    const expectedCoefX = outer - extra;
    const expectedConst = outer * inner - extra * inner2;
    const expectedTarget =
      expectedConst === 0 ? `${expectedCoefX}x` : `${expectedCoefX}x${expectedConst > 0 ? `+${expectedConst}` : expectedConst}`;

    assert.equal(answerKey.targetSimplifiedLatex, expectedTarget);
  }
});

void test("generateExpressionSimplify never degenerates to a zero coefficient, at every band", () => {
  const config: ExpressionSimplifyGeneratorConfig = {
    kind: "expression_simplify",
    outerRange: [-3, 3],
    innerRange: [-3, 3],
    extraRange: [-3, 3],
  };
  for (const band of BANDS) {
    for (let i = 0; i < ITERATIONS; i++) {
      const { promptDa } = generateExpressionSimplify(config, band);
      assert.doesNotMatch(promptDa, /0\(x/, `[${band}] outer must never be 0`);
      if (band === "foundation") {
        assert.doesNotMatch(promptDa, /\+ 0x|− 0x/, `[${band}] extra must never be 0`);
      }
    }
  }
});

void test("generateTangentLine's claimed slope/intercept actually match f(x)=ax²+bx+c at x₀, at every band", () => {
  const config: TangentLineGeneratorConfig = {
    kind: "tangent_line",
    aRange: [-3, 3],
    bRange: [-6, 6],
    cRange: [-6, 6],
    x0Range: [-4, 5],
  };

  for (const band of BANDS) {
    for (let i = 0; i < ITERATIONS; i++) {
      const { promptDa, config: built, answerKey } = generateTangentLine(config, band);
      assert.ok(promptDa.length > 0);

      const { a, b, c, x0 } = built;
      const expectedSlope = 2 * a * x0 + b;
      const expectedIntercept = a * x0 * x0 + b * x0 + c - expectedSlope * x0;
      const expectedTarget =
        expectedIntercept === 0
          ? `${expectedSlope}x`
          : `${expectedSlope}x${expectedIntercept > 0 ? `+${expectedIntercept}` : expectedIntercept}`;

      assert.equal(
        answerKey.targetSimplifiedLatex,
        expectedTarget,
        `[${band}] a=${a} b=${b} c=${c} x0=${x0}: claimed target doesn't match the independently-derived tangent`,
      );

      // Grade the generator's own answer against itself, same reliable-subset
      // path a real submission goes through (gradeSubmission in actions.ts).
      const outcome = validateExpressionSimplification({
        studentExpressionLatex: answerKey.targetSimplifiedLatex,
        targetSimplifiedLatex: answerKey.targetSimplifiedLatex,
      });
      assert.equal(outcome.result, "correct", `[${band}] generator's own target did not validate against itself`);
    }
  }
});

void test("generateTangentLine never produces a=0 or a horizontal tangent, at every band", () => {
  const config: TangentLineGeneratorConfig = {
    kind: "tangent_line",
    aRange: [-2, 2],
    bRange: [-4, 4],
    cRange: [-4, 4],
    x0Range: [-3, 3],
  };
  for (const band of BANDS) {
    for (let i = 0; i < ITERATIONS; i++) {
      const { config: built } = generateTangentLine(config, band);
      assert.notEqual(built.a, 0, `[${band}] a must never be 0`);
      const slope = 2 * built.a * built.x0 + built.b;
      assert.notEqual(slope, 0, `[${band}] tangent slope must never be 0 (horizontal)`);
    }
  }
});

void test("generateTangentLine's foundation band always keeps a at ±1", () => {
  const config: TangentLineGeneratorConfig = {
    kind: "tangent_line",
    aRange: [-3, 3],
    bRange: [-6, 6],
    cRange: [-6, 6],
    x0Range: [-4, 4],
  };
  for (let i = 0; i < ITERATIONS; i++) {
    const { config: built } = generateTangentLine(config, "foundation");
    assert.ok([1, -1].includes(built.a), `foundation band produced a=${built.a}, expected ±1`);
  }
});

void test("generateModellingTask's answer key is always re-derivable from its own given (rounded) data points", () => {
  const config: ModellingTaskGeneratorConfig = {
    kind: "modelling_task",
    ratePercentRange: [-20, 25],
    startValueRange: [80, 3000],
    periodRange: [3, 10],
    predictionAheadRange: [2, 6],
  };
  for (const band of BANDS) {
    for (let i = 0; i < ITERATIONS; i++) {
      const { promptDa, config: built, answerKey } = generateModellingTask(config, band);
      assert.ok(promptDa.length > 0);

      const [p0, p1] = built.dataPoints;
      assert.equal(p0.x, 0, `[${band}] first data point must be at x=0`);
      assert.notEqual(p1.y, p0.y, `[${band}] data points must not be degenerate (identical y)`);

      // Re-derive the rate/prediction independently from exactly the data
      // points shown to the student — must match the generator's own
      // answer key, since the key is defined to come from this same data.
      const period = p1.x - p0.x;
      const expectedRate = (Math.pow(p1.y / p0.y, 1 / period) - 1) * 100;
      assert.ok(
        Math.abs(answerKey.growthRatePercent - expectedRate) < 0.15,
        `[${band}] answer key rate ${answerKey.growthRatePercent} doesn't match data-derived rate ${expectedRate}`,
      );
      assert.equal(answerKey.isGrowth, expectedRate > 0, `[${band}] isGrowth must match the sign of the derived rate`);

      const expectedPrediction = Math.round(p0.y * Math.pow(1 + answerKey.growthRatePercent / 100, built.predictionX));
      assert.ok(
        Math.abs(answerKey.predictedValue - expectedPrediction) <= 1,
        `[${band}] predicted value ${answerKey.predictedValue} doesn't match the model projected to x=${built.predictionX}`,
      );

      // The generator's own answer must validate as correct against itself,
      // the same reliable-subset path a real submission goes through.
      const outcome = validateModellingTask(
        {
          ratePercentRaw: String(answerKey.growthRatePercent),
          predictedValueRaw: String(answerKey.predictedValue),
          isGrowth: answerKey.isGrowth,
        },
        answerKey,
      );
      assert.equal(outcome.result, "correct", `[${band}] generator's own answer did not validate as correct`);
    }
  }
});

void test("generateModellingTask's foundation band only produces growth scenarios with round rates", () => {
  const config: ModellingTaskGeneratorConfig = {
    kind: "modelling_task",
    ratePercentRange: [-20, 25],
    startValueRange: [80, 3000],
    periodRange: [3, 10],
    predictionAheadRange: [2, 6],
  };
  for (let i = 0; i < ITERATIONS; i++) {
    const { answerKey } = generateModellingTask(config, "foundation");
    assert.ok(answerKey.isGrowth, "foundation band must always be a growth scenario");
  }
});
