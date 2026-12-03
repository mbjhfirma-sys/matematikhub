import { test } from "node:test";
import assert from "node:assert/strict";
import { registerAllTeachingActivities } from "../src/lib/teaching/activities/index";
import { getTeachingActivity, hasTeachingActivity, listTeachingActivities, getTeachingActivityForLesson } from "../src/lib/teaching/registry";
import { TEACHING_MODE_WIDGETS } from "../src/components/teaching/teaching-mode-widgets";
import type { NumberLineExploreState, NumberLineExploreModel } from "../src/lib/teaching/activities/number-line-explore";
import type { PowerExploreState, PowerExploreModel } from "../src/lib/teaching/activities/power-explore";
import type { FractionEquivalenceState, FractionEquivalenceModel } from "../src/lib/teaching/activities/fraction-equivalence";
import type { EquationBalanceState, EquationBalanceModel } from "../src/lib/teaching/activities/equation-balance";
import type { PercentageBarState, PercentageBarModel } from "../src/lib/teaching/activities/percentage-bar";
import type { GrowthFactorState, GrowthFactorModel } from "../src/lib/teaching/activities/growth-factor-explore";
import type { InterestTimelineState, InterestTimelineModel } from "../src/lib/teaching/activities/interest-timeline";
import { CAS_EQUATIONS, type CasWorkflowState, type CasWorkflowModel } from "../src/lib/teaching/activities/cas-workflow";
import type { GraphEquationExploreState, GraphEquationExploreModel } from "../src/lib/teaching/activities/graph-equation-explore";
import type { FunctionMachineState, FunctionMachineModel } from "../src/lib/teaching/activities/function-machine";
import { intersectLines } from "../src/components/math-board/graph-math";

registerAllTeachingActivities();

void test("registry: every registered activity declares the core fields and a non-empty compatibleLessonCodes", () => {
  const activities = listTeachingActivities();
  assert.ok(activities.length >= 9);
  for (const a of activities) {
    assert.ok(a.activityId.length > 0);
    assert.ok(a.learningObjectiveDa.length > 0);
    assert.ok(a.compatibleLessonCodes.length > 0);
    assert.ok(a.allowedInteractionsDa.length > 0);
    assert.ok(a.educationalCompletionConditionDa.length > 0);
    assert.ok(a.animationBehaviorDa.length > 0);
    assert.ok(a.accessibilityNotesDa.length > 0);
    assert.equal(typeof a.computeModel, "function");
    assert.equal(typeof a.explainDa, "function");
  }
});

void test("registry: hasTeachingActivity/getTeachingActivity/getTeachingActivityForLesson are all consistent with each other", () => {
  assert.equal(hasTeachingActivity("power-explore.repeated-multiplication.v1"), true);
  assert.equal(hasTeachingActivity("not-a-real-activity"), false);
  assert.throws(() => getTeachingActivity("not-a-real-activity"));
  const forLesson = getTeachingActivityForLesson("HF-MAT-C-03-01");
  assert.equal(forLesson?.activityId, "power-explore.repeated-multiplication.v1");
  assert.equal(getTeachingActivityForLesson("HF-MAT-C-99-99"), null);
});

void test("the two registries (teaching activities, teaching-mode widgets) never drift apart", () => {
  const activityLessonCodes = new Set(listTeachingActivities().flatMap((a) => [...a.compatibleLessonCodes]));
  for (const code of Object.keys(TEACHING_MODE_WIDGETS)) {
    assert.ok(activityLessonCodes.has(code), `${code} has a registered widget but no registered teaching activity declares it compatible`);
  }
  for (const code of activityLessonCodes) {
    assert.ok(code in TEACHING_MODE_WIDGETS, `${code} has a registered teaching activity but no widget in TEACHING_MODE_WIDGETS`);
  }
});

void test("power-explore.repeated-multiplication.v1: the model's value always matches an independently computed power, for every in-range state", () => {
  const activity = getTeachingActivity<PowerExploreState, PowerExploreModel>("power-explore.repeated-multiplication.v1");
  for (let base = 2; base <= 9; base++) {
    for (let exponent = 1; exponent <= 5; exponent++) {
      const model = activity.computeModel({ base, exponent });
      assert.equal(model.value, Math.pow(base, exponent));
      // The expansion string, read as plain multiplication, must evaluate to the same value.
      const recomputed = new Function(`return ${model.expansion.replace(/·/g, "*")}`)(); // test-only: evaluating the exact displayed expansion string is the point of this check
      assert.equal(recomputed, model.value);
    }
  }
});

void test("power-explore.repeated-multiplication.v1: runningProducts is the exact step-by-step build-up the playback animation reveals", () => {
  const activity = getTeachingActivity<PowerExploreState, PowerExploreModel>("power-explore.repeated-multiplication.v1");
  for (let base = 2; base <= 9; base++) {
    for (let exponent = 1; exponent <= 5; exponent++) {
      const model = activity.computeModel({ base, exponent });
      assert.equal(model.runningProducts.length, exponent + 1);
      assert.equal(model.runningProducts[0], 1);
      assert.equal(model.runningProducts[exponent], model.value);
      for (let k = 1; k <= exponent; k++) {
        assert.equal(model.runningProducts[k], model.runningProducts[k - 1] * base, `step ${k} must be the previous step times base, not recomputed independently`);
      }
    }
  }
});

void test("power-explore.repeated-multiplication.v1: explainDa and discoveryQuestionsDa are non-empty and reflect the current state", () => {
  const activity = getTeachingActivity<PowerExploreState, PowerExploreModel>("power-explore.repeated-multiplication.v1");
  const state = { base: 5, exponent: 4 };
  const model = activity.computeModel(state);
  const explanation = activity.explainDa(state, model);
  assert.ok(explanation.includes("5") && explanation.includes("4"));
  const questions = activity.discoveryQuestionsDa?.(state, model) ?? [];
  assert.ok(questions.length > 0);
});

void test("fraction-equivalence.extend.v1: the extended fraction is always exactly equal in value to the base fraction (cross-multiplication, independent of the activity's own formula)", () => {
  const activity = getTeachingActivity<FractionEquivalenceState, FractionEquivalenceModel>("fraction-equivalence.extend.v1");
  for (let baseIndex = 0; baseIndex < 5; baseIndex++) {
    for (let multiplier = 2; multiplier <= 4; multiplier++) {
      const model = activity.computeModel({ baseIndex, multiplier });
      assert.equal(model.base.n * model.extendedDenominator, model.extendedNumerator * model.base.d, `${model.base.n}/${model.base.d} must equal ${model.extendedNumerator}/${model.extendedDenominator}`);
      assert.equal(model.extendedNumerator, model.base.n * multiplier);
      assert.equal(model.extendedDenominator, model.base.d * multiplier);
    }
  }
});

void test("equation-balance.preserve-equality.v1: every step keeps the equation a true statement about the SAME solution, and the broken-balance demo genuinely fails verification", () => {
  const activity = getTeachingActivity<EquationBalanceState, EquationBalanceModel>("equation-balance.preserve-equality.v1");
  const A = 3, B = 2, C = 14;
  const trueSolution = (C - B) / A;

  const step0 = activity.computeModel({ step: 0, brokenBalanceShown: false });
  assert.equal(step0.solutionX, trueSolution);
  assert.equal(step0.isSolved, false);

  const step1 = activity.computeModel({ step: 1, brokenBalanceShown: false });
  // "3x" = "12" after subtracting 2 from both sides — independently verified.
  assert.equal(step1.rightSide, String(C - B));

  const step2 = activity.computeModel({ step: 2, brokenBalanceShown: false });
  assert.equal(step2.isSolved, true);
  assert.equal(step2.rightSide, String(trueSolution));

  const broken = activity.computeModel({ step: 1, brokenBalanceShown: true }).broken;
  if (!broken) throw new Error("expected a broken-balance demonstration at step 1");
  // The broken-balance demo deliberately uses a SEPARATE equation
  // (2x+6=14, matching the manuscript's own second worked example) from
  // the main solve above (3x+2=14) — both wrongX=7 and the real solution
  // x=4 stay clean integers this way, independently recomputed here.
  assert.equal(broken.wrongX, 7);
  assert.equal(broken.originalLeft, "2x + 6");
  // The whole point: plugging the wrong x back into the ORIGINAL equation must NOT check out.
  assert.notEqual(broken.checkLeft, broken.checkRight);
  assert.equal(broken.checkLeft, 2 * broken.wrongX + 6);
});

void test("percentage-bar.part-whole.v1: the amount always matches an independently recomputed percent-of-quantity", () => {
  const activity = getTeachingActivity<PercentageBarState, PercentageBarModel>("percentage-bar.part-whole.v1");
  for (let percent = 0; percent <= 100; percent += 5) {
    for (let presetIndex = 0; presetIndex < 4; presetIndex++) {
      const model = activity.computeModel({ percent, presetIndex });
      assert.equal(model.percent, percent);
      // Independent recomputation via plain division, not the activity's own multiplication order.
      const independentAmount = model.baseAmount / (100 / percent || Infinity);
      if (percent === 0) {
        assert.equal(model.amount, 0);
      } else {
        assert.ok(Math.abs(model.amount - independentAmount) < 1e-9);
      }
    }
  }
});

void test("percentage-bar.part-whole.v1: explainDa reflects the current percent and amount", () => {
  const activity = getTeachingActivity<PercentageBarState, PercentageBarModel>("percentage-bar.part-whole.v1");
  const state = { percent: 40, presetIndex: 1 };
  const model = activity.computeModel(state);
  const explanation = activity.explainDa(state, model);
  assert.ok(explanation.includes("40") && explanation.includes(String(model.amount)));
});

void test("growth-factor.explore.v1: the factor and new amount always match an independently recomputed value", () => {
  const activity = getTeachingActivity<GrowthFactorState, GrowthFactorModel>("growth-factor.explore.v1");
  for (let percentSigned = -50; percentSigned <= 100; percentSigned += 5) {
    for (let presetIndex = 0; presetIndex < 3; presetIndex++) {
      const model = activity.computeModel({ percentSigned, presetIndex });
      const independentFactor = (100 + percentSigned) / 100;
      assert.ok(Math.abs(model.factor - independentFactor) < 1e-9);
      const independentNewAmount = model.baseAmount + (model.baseAmount * percentSigned) / 100;
      assert.ok(Math.abs(model.newAmount - independentNewAmount) < 1e-9);
    }
  }
});

void test("growth-factor.explore.v1: explainDa names the correct growth/decline direction", () => {
  const activity = getTeachingActivity<GrowthFactorState, GrowthFactorModel>("growth-factor.explore.v1");
  const growth = activity.computeModel({ percentSigned: 20, presetIndex: 0 });
  assert.match(activity.explainDa({ percentSigned: 20, presetIndex: 0 }, growth), /vækst/);
  const decline = activity.computeModel({ percentSigned: -20, presetIndex: 0 });
  assert.match(activity.explainDa({ percentSigned: -20, presetIndex: 0 }, decline), /fald/);
});

void test("interest-timeline.compound-growth.v1: the compound series always matches an independently reimplemented loop, and strictly exceeds the simple series after year 1 for a positive rate", () => {
  const activity = getTeachingActivity<InterestTimelineState, InterestTimelineModel>("interest-timeline.compound-growth.v1");
  for (let startPresetIndex = 0; startPresetIndex < 3; startPresetIndex++) {
    for (const percent of [1, 5, 10, 20]) {
      const years = 8;
      const model = activity.computeModel({ startPresetIndex, percent, years });
      let compoundIndependent = model.startCapital;
      for (let year = 0; year <= years; year++) {
        assert.ok(Math.abs(model.compoundSeries[year] - compoundIndependent) < 0.01, `year ${year}: ${model.compoundSeries[year]} vs ${compoundIndependent}`);
        compoundIndependent = model.startCapital * Math.pow(1 + percent / 100, year + 1);
      }
      for (let year = 2; year <= years; year++) {
        assert.ok(model.compoundSeries[year] > model.simpleSeries[year], `year ${year}: compound ${model.compoundSeries[year]} should exceed simple ${model.simpleSeries[year]} for a positive rate`);
      }
    }
  }
});

void test("cas-workflow.solve-and-verify.v1: every stated solution independently checks out in its own equation, and the square-side example filters out the negative root", () => {
  const activity = getTeachingActivity<CasWorkflowState, CasWorkflowModel>("cas-workflow.solve-and-verify.v1");
  for (let equationIndex = 0; equationIndex < CAS_EQUATIONS.length; equationIndex++) {
    const model = activity.computeModel({ equationIndex });
    for (const v of model.verifications) {
      // Independent recomputation: evaluate the equation's own lhs/rhs directly, not trusting `checksOut`.
      const independentCheck = Math.abs(model.equation.lhs(v.value) - model.equation.rhs(v.value)) < 1e-9;
      assert.equal(v.checksOut, independentCheck);
      assert.equal(v.checksOut, true, `solution ${v.value} of "${model.equation.labelDa}" must actually satisfy the equation`);
    }
  }
  const squareSide = activity.computeModel({ equationIndex: 2 });
  assert.deepEqual(
    squareSide.verifications.filter((v) => v.isMeaningful).map((v) => v.value),
    [4],
  );
  assert.equal(
    squareSide.verifications.find((v) => v.value === -4)?.isMeaningful,
    false,
  );
});

void test("cas-workflow.solve-and-verify.v1: explainDa names every returned solution and, when a context exists, explains which is relevant", () => {
  const activity = getTeachingActivity<CasWorkflowState, CasWorkflowModel>("cas-workflow.solve-and-verify.v1");
  const twoSolutions = activity.computeModel({ equationIndex: 1 });
  const explanation = activity.explainDa({ equationIndex: 1 }, twoSolutions);
  assert.ok(explanation.includes("-4") && explanation.includes("4"));
  const withContext = activity.computeModel({ equationIndex: 2 });
  const contextExplanation = activity.explainDa({ equationIndex: 2 }, withContext);
  assert.match(contextExplanation, /relevante løsning her er 4/);
});

void test("graph-equation-explore.line-intersection.v1: computeModel's intersection always matches the shared graph-engine's own intersectLines, for every one of the three cases", () => {
  const activity = getTeachingActivity<GraphEquationExploreState, GraphEquationExploreModel>("graph-equation-explore.line-intersection.v1");
  for (let a2 = -3; a2 <= 3; a2++) {
    for (let b2 = -3; b2 <= 3; b2++) {
      const state = { a1: 1, b1: 2, a2, b2 };
      const model = activity.computeModel(state);
      assert.deepEqual(model.intersection, intersectLines(1, 2, a2, b2));
    }
  }
});

void test("graph-equation-explore.line-intersection.v1: explainDa correctly names all three cases (unique/none/infinite)", () => {
  const activity = getTeachingActivity<GraphEquationExploreState, GraphEquationExploreModel>("graph-equation-explore.line-intersection.v1");
  const unique = { a1: 1, b1: 2, a2: -1, b2: 5 };
  assert.match(activity.explainDa(unique, activity.computeModel(unique)), /skærer i præcis ét punkt/);
  const parallel = { a1: 1, b1: 2, a2: 1, b2: 5 };
  assert.match(activity.explainDa(parallel, activity.computeModel(parallel)), /ingen løsning/);
  const identical = { a1: 1, b1: 2, a2: 1, b2: 2 };
  assert.match(activity.explainDa(identical, activity.computeModel(identical)), /uendeligt mange løsninger/);
});

void test("function-machine.explore.v1: the model's output always matches an independently recomputed a*x+b, for a range of states", () => {
  const activity = getTeachingActivity<FunctionMachineState, FunctionMachineModel>("function-machine.explore.v1");
  for (let a = -4; a <= 4; a++) {
    for (let b = -6; b <= 6; b++) {
      for (let inputX = -3; inputX <= 3; inputX++) {
        const model = activity.computeModel({ a, b, inputX });
        assert.equal(model.outputY, a * inputX + b);
      }
    }
  }
});

void test("function-machine.explore.v1: explainDa names the actual input and output values", () => {
  const activity = getTeachingActivity<FunctionMachineState, FunctionMachineModel>("function-machine.explore.v1");
  const state = { a: 2, b: 3, inputX: 4 };
  const model = activity.computeModel(state);
  const explanation = activity.explainDa(state, model);
  assert.ok(explanation.includes("4") && explanation.includes(String(model.outputY)));
});

void test("number-line-explore.movement-and-compare.v1: 'movement' result always matches an independently recomputed start+delta", () => {
  const activity = getTeachingActivity<NumberLineExploreState, NumberLineExploreModel>("number-line-explore.movement-and-compare.v1");
  for (let start = -10; start <= 10; start++) {
    for (let delta = -8; delta <= 8; delta++) {
      const model = activity.computeModel({ mode: "movement", start, delta, compareA: -6, compareB: -2 });
      assert.equal(model.result, start + delta);
    }
  }
});

void test("number-line-explore.movement-and-compare.v1: 'compare' always picks the actual larger number, including when the smaller-magnitude number is larger", () => {
  const activity = getTeachingActivity<NumberLineExploreState, NumberLineExploreModel>("number-line-explore.movement-and-compare.v1");
  for (let a = -10; a <= 10; a++) {
    for (let b = -10; b <= 10; b++) {
      const model = activity.computeModel({ mode: "compare", start: -2, delta: 5, compareA: a, compareB: b });
      assert.equal(model.larger, Math.max(a, b));
    }
  }
  // The exact case this activity exists to teach: -2 (smaller digit) is
  // larger than -6 (bigger digit) — confirms the model never silently
  // reasons about digit size instead of position.
  const model = activity.computeModel({ mode: "compare", start: -2, delta: 5, compareA: -6, compareB: -2 });
  assert.equal(model.larger, -2);
});

void test("number-line-explore.movement-and-compare.v1: explainDa names the real numbers involved, for both modes", () => {
  const activity = getTeachingActivity<NumberLineExploreState, NumberLineExploreModel>("number-line-explore.movement-and-compare.v1");
  const movementState = { mode: "movement" as const, start: -2, delta: 5, compareA: -6, compareB: -2 };
  const movementModel = activity.computeModel(movementState);
  const movementExplanation = activity.explainDa(movementState, movementModel);
  assert.ok(movementExplanation.includes("-2") && movementExplanation.includes("5") && movementExplanation.includes("3"));

  const compareState = { mode: "compare" as const, start: -2, delta: 5, compareA: -6, compareB: -2 };
  const compareModel = activity.computeModel(compareState);
  const compareExplanation = activity.explainDa(compareState, compareModel);
  assert.ok(compareExplanation.includes("-2"));
});
