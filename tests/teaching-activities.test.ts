import { test } from "node:test";
import assert from "node:assert/strict";
import { registerAllTeachingActivities } from "../src/lib/teaching/activities/index";
import { getTeachingActivity, hasTeachingActivity, listTeachingActivities, getTeachingActivityForLesson } from "../src/lib/teaching/registry";
import { TEACHING_MODE_WIDGETS } from "../src/components/teaching/teaching-mode-widgets";
import type { PowerExploreState, PowerExploreModel } from "../src/lib/teaching/activities/power-explore";
import type { FractionEquivalenceState, FractionEquivalenceModel } from "../src/lib/teaching/activities/fraction-equivalence";
import type { EquationBalanceState, EquationBalanceModel } from "../src/lib/teaching/activities/equation-balance";

registerAllTeachingActivities();

void test("registry: every registered activity declares the core fields and a non-empty compatibleLessonCodes", () => {
  const activities = listTeachingActivities();
  assert.ok(activities.length >= 3);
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
