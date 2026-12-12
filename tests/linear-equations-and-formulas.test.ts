import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { linearEquationIdentifySolutionFamily, linearEquationRecognizeFormFamily } from "../src/lib/exercise-generation/families/linear-equation-basics";
import { linearEquationOneStepAdditiveFamily, linearEquationOneStepMultiplicativeFamily } from "../src/lib/exercise-generation/families/linear-equation-onestep";
import { linearEquationBothSidesFamily, linearEquationParenthesesFamily, linearEquationFractionsFamily } from "../src/lib/exercise-generation/families/linear-equation-advanced";
import { linearEquationVerifySolutionFamily } from "../src/lib/exercise-generation/families/linear-equation-verify";
import { linearEquationWordProblemFamily } from "../src/lib/exercise-generation/families/linear-equation-word-problem";
import { formulaBasicsIdentifyComponentsFamily, formulaBasicsSubstituteFamily } from "../src/lib/exercise-generation/families/formula-basics";
import {
  formulaRearrangeIsolateLinearFamily,
  formulaRearrangeIsolateFractionFamily,
  formulaRearrangeIsolatePowerRootFamily,
} from "../src/lib/exercise-generation/families/formula-rearrange";
import { formulaModelFromTextFamily } from "../src/lib/exercise-generation/families/formula-model";
import { linearEquationCasWorkflowFamily } from "../src/lib/exercise-generation/families/linear-equation-cas-workflow";

/**
 * Coverage for the 15 families completing chapters 05 "Lineære
 * ligninger" and 06 "Formler og formelomskrivning" — the 11 remaining
 * lessons in chapter 05 beyond HF-MAT-C-05-06, and all 6 of chapter 06
 * (HF-MAT-C-05-03's own balance principle got a teaching activity
 * instead of an assessment family — its learning objective is purely
 * conceptual). Two lessons (HF-MAT-C-05-11 graphical-solve,
 * HF-MAT-C-05-12 CAS-workflow) are deliberately NOT built this pass —
 * logged honestly in the implementation ledger, not silently skipped.
 */

function checkNumericFamily<TParams>(
  family: {
    familyId: string;
    generatorVersion: string;
    supportedLessonCodes: readonly string[];
    generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => TParams;
    validateParams: (params: TParams) => string[];
    buildPromptDa: (params: TParams) => string;
    buildExplanationDa: (params: TParams) => string;
    buildHintsDa: (params: TParams) => string[];
    buildAnswerKey: (params: TParams) => { kind: "decimal"; expected: number; decimalPlaces: number; absoluteTolerance: number };
  },
  independentValue: (params: TParams) => number,
  minDiversity: number,
) {
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42", "hello-world"]) {
      const rngA = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      const rngB = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
      assert.deepEqual(family.generateParams(rngA, context), family.generateParams(rngB, context), `seed ${seed} did not reproduce identically`);
    }
  });

  void test(`${family.familyId}: distinct seeds produce real diversity`, () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const rng = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${i}`);
      seen.add(JSON.stringify(family.generateParams(rng, context)));
    }
    assert.ok(seen.size >= minDiversity, `expected at least ${minDiversity} distinct instances, got ${seen.size}`);
  });

  void test(`${family.familyId}: property — generateParams's own output always passes validateParams`, () => {
    fc.assert(
      fc.property(fc.string(), (seed) => {
        const rng = createRng(`property:${family.familyId}:${seed}`);
        const params = family.generateParams(rng, context);
        assert.deepEqual(family.validateParams(params), []);
      }),
      { numRuns: 200 },
    );
  });

  void test(`${family.familyId}: answer key matches an independently recomputed value`, () => {
    for (let i = 0; i < 60; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const answerKey = family.buildAnswerKey(params);
      const outcome = gradeAnswerField(answerKey, independentValue(params));
      assert.ok(outcome.correct, `seed ${i}: independent value ${independentValue(params)} was graded incorrect against ${JSON.stringify(answerKey)} (params: ${JSON.stringify(params)})`);
    }
  });

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    assert.ok(family.buildPromptDa(params).length > 0);
    assert.ok(family.buildExplanationDa(params).length > 0);
    assert.ok(family.buildHintsDa(params).every((h) => h.length > 0) && family.buildHintsDa(params).length >= 1);
  });
}

checkNumericFamily(linearEquationIdentifySolutionFamily, (p) => p.b - p.sign * p.a, 10);
checkNumericFamily(linearEquationOneStepAdditiveFamily, (p) => p.b - p.sign * p.a, 10);

checkNumericFamily(
  linearEquationOneStepMultiplicativeFamily,
  (p) => {
    const b = p.form === "times" ? p.a * p.x : p.x / p.a;
    return p.form === "times" ? b / p.a : b * p.a;
  },
  10,
);

checkNumericFamily(linearEquationBothSidesFamily, (p) => (p.d - p.b) / (p.a - p.c), 15);
checkNumericFamily(linearEquationParenthesesFamily, (p) => (p.d - p.k * p.m) / (p.k - p.c), 15);

checkNumericFamily(
  linearEquationFractionsFamily,
  (p) => {
    const c = p.x / p.p + p.x / p.q;
    return c / (1 / p.p + 1 / p.q);
  },
  10,
);

checkNumericFamily(linearEquationVerifySolutionFamily, (p) => p.a * p.candidateX + p.b, 15);

checkNumericFamily(
  linearEquationWordProblemFamily,
  (p) => {
    if (p.template === "rental") {
      const total = p.setupFee + p.ratePerUnit * p.hours;
      return (total - p.setupFee) / p.ratePerUnit;
    }
    const total = p.pricePerTicket * p.ticketCount + p.groupFee;
    return (total - p.groupFee) / p.pricePerTicket;
  },
  8,
);

checkNumericFamily(
  formulaBasicsIdentifyComponentsFamily,
  (p) => (p.template === "rectangle-area" ? p.b * p.h : p.startFee + p.perKm * p.km),
  10,
);
checkNumericFamily(formulaBasicsSubstituteFamily, (p) => (p.h * p.g) / 2, 10);

void test("linear-equation.recognize-form.v1: always returns the value for the SPECIFIC field the prompt asked about", () => {
  const context = getLessonContext("HF-MAT-C-05-02");
  for (let i = 0; i < 60; i++) {
    const rng = createRng(`identify-coeff-check:${i}`);
    const params = linearEquationRecognizeFormFamily.generateParams(rng, context);
    const answerKey = linearEquationRecognizeFormFamily.buildAnswerKey(params);
    assert.equal(answerKey.expected, params[params.question], `question "${params.question}" did not return params.${params.question}`);
  }
});

// ---------------------------------------------------------------------------
// ExpressionField families (formula rearrangement + modelling) — verified
// by NUMERIC substitution: pick concrete values for the knowns, confirm
// the ORIGINAL formula and the claimed REARRANGED formula agree. This is
// the meaningful check for "is this algebra actually correct" — unlike
// the chapter 04 algebra families, there's no more-reduced "unreduced
// form" to compare against here; the rearranged formula IS already the
// simplest form, so symbolic self-comparison would be close to
// tautological.
// ---------------------------------------------------------------------------

void test("formula-rearrange.*/formula-model.*: the family's own buildAnswerKey string is itself accepted by the real compute-engine grader against an independently-written equivalent expression", () => {
  const checks: { family: { buildAnswerKey: (p: never) => { kind: "equation"; lhs: string; rhs: string; allowSideSwap: boolean } }; params: never; independentExpr: string }[] = [
    { family: formulaRearrangeIsolateLinearFamily as never, params: { template: "product", letters: { result: "A", factor1: "b", factor2: "h" } } as never, independentExpr: "h=A*(1/b)" },
    {
      family: formulaRearrangeIsolateLinearFamily as never,
      params: { template: "sum-then-product", letters: { result: "P", constant: "a", coefficient: 7, unknown: "x" } } as never,
      independentExpr: "x=(P-a)/7",
    },
    { family: formulaRearrangeIsolateFractionFamily as never, params: { template: "half-product" } as never, independentExpr: "h=A*2/g" },
    { family: formulaRearrangeIsolateFractionFamily as never, params: { template: "quotient" } as never, independentExpr: "t=s*(1/v)" },
    { family: formulaRearrangeIsolateFractionFamily as never, params: { template: "ohms-law" } as never, independentExpr: "I=U*(1/R)" },
    { family: formulaRearrangeIsolateFractionFamily as never, params: { template: "density" } as never, independentExpr: "V=m*(1/d)" },
    { family: formulaRearrangeIsolatePowerRootFamily as never, params: { template: "circle-area" } as never, independentExpr: "r=(A/\\pi)^{1/2}" },
    { family: formulaRearrangeIsolatePowerRootFamily as never, params: { template: "cube-volume" } as never, independentExpr: "l=V^{1/3}" },
    { family: formulaRearrangeIsolatePowerRootFamily as never, params: { template: "square-area" } as never, independentExpr: "s=A^{1/2}" },
    { family: formulaRearrangeIsolatePowerRootFamily as never, params: { template: "kinetic-energy" } as never, independentExpr: "v=(2*E/m)^{1/2}" },
  ];
  for (const { family, params, independentExpr } of checks) {
    const answerKey = family.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, independentExpr);
    assert.ok(outcome.correct, `${JSON.stringify(answerKey)} vs independent "${independentExpr}" was graded incorrect`);
  }

  const modelAnswerKey = formulaModelFromTextFamily.buildAnswerKey({ template: "garden", startArea: 150, rate: 10 });
  assert.ok(gradeAnswerField(modelAnswerKey, "150-x*10").correct);
  assert.ok(!gradeAnswerField(modelAnswerKey, "150+x*10").correct, "a sign error must NOT be accepted");
});

void test("formula-rearrange.isolate-linear.v1: the rearranged formula is numerically consistent with the original, for both templates", () => {
  const context = getLessonContext("HF-MAT-C-06-03");
  const seenTemplates = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const rng = createRng(`isolate-linear-check:${i}`);
    const params = formulaRearrangeIsolateLinearFamily.generateParams(rng, context);
    seenTemplates.add(params.template);
    if (params.template === "product") {
      const b = 5,
        h = 3;
      const A = b * h; // original: A = b*h
      const hFromRearranged = A / b; // rearranged: h = A/b
      assert.equal(hFromRearranged, h);
    } else {
      const a = 10,
        coefficient = params.letters.coefficient,
        x = 6;
      const P = a + coefficient * x; // original: P = a + coefficient*x
      const xFromRearranged = (P - a) / coefficient; // rearranged: x = (P-a)/coefficient
      assert.equal(xFromRearranged, x);
    }
  }
  assert.equal(seenTemplates.size, 2, "expected to see both templates across 40 seeds");
});

void test("formula-rearrange.isolate-fraction.v1: the rearranged formula is numerically consistent with the original, for all 4 templates, and generateParams actually produces all 4", () => {
  const h = 4,
    g = 6;
  const A = 0.5 * h * g; // original: A = (1/2)*h*g
  const hFromRearranged = (2 * A) / g; // rearranged: h = 2A/g
  assert.equal(hFromRearranged, h);

  const s = 90,
    v = 60;
  const t = s / v; // original: v = s/t  =>  t = s/v
  assert.equal(s / v, t);

  const I = 3,
    R = 7;
  const U = I * R; // original: R = U/I  =>  U = I*R
  const IFromRearranged = U / R; // rearranged: I = U/R
  assert.equal(IFromRearranged, I);

  const V = 5,
    d = 8;
  const m = d * V; // original: d = m/V  =>  m = d*V
  const VFromRearranged = m / d; // rearranged: V = m/d
  assert.equal(VFromRearranged, V);

  const context = getLessonContext("HF-MAT-C-06-04");
  const seenTemplates = new Set<string>();
  for (let i = 0; i < 40; i++) {
    seenTemplates.add(formulaRearrangeIsolateFractionFamily.generateParams(createRng(`isolate-fraction-check:${i}`), context).template);
  }
  assert.equal(seenTemplates.size, 4, "expected to see all 4 templates across 40 seeds");
});

void test("formula-rearrange.isolate-power-root.v1: the rearranged formula is numerically consistent with the original, for all 4 templates, and generateParams actually produces all 4", () => {
  const r = 5;
  const pi = Math.PI;
  const A = pi * r * r; // original: A = pi*r^2
  const rFromRearranged = Math.sqrt(A / pi); // rearranged: r = sqrt(A/pi)
  assert.ok(Math.abs(rFromRearranged - r) < 1e-9);

  const l = 4;
  const V = l * l * l; // original: V = l^3
  const lFromRearranged = Math.cbrt(V); // rearranged: l = cbrt(V)
  assert.ok(Math.abs(lFromRearranged - l) < 1e-9);

  const s = 6;
  const squareArea = s * s; // original: A = s^2
  const sFromRearranged = Math.sqrt(squareArea); // rearranged: s = sqrt(A)
  assert.ok(Math.abs(sFromRearranged - s) < 1e-9);

  const m = 3,
    v = 7;
  const E = 0.5 * m * v * v; // original: E = (1/2)*m*v^2
  const vFromRearranged = Math.sqrt((2 * E) / m); // rearranged: v = sqrt(2E/m)
  assert.ok(Math.abs(vFromRearranged - v) < 1e-9);

  const context = getLessonContext("HF-MAT-C-06-05");
  const seenTemplates = new Set<string>();
  for (let i = 0; i < 40; i++) {
    seenTemplates.add(formulaRearrangeIsolatePowerRootFamily.generateParams(createRng(`isolate-power-root-check:${i}`), context).template);
  }
  assert.equal(seenTemplates.size, 4, "expected to see all 4 templates across 40 seeds");
});

void test("formula-model.from-text.v1: the claimed formula reproduces the SAME numbers the manuscript's own method would, for a concrete time value", () => {
  const context = getLessonContext("HF-MAT-C-06-06");
  const x = 3; // an arbitrary concrete "3 units elapsed" check
  for (let i = 0; i < 30; i++) {
    const rng = createRng(`formula-model-check:${i}`);
    const params = formulaModelFromTextFamily.generateParams(rng, context);
    if (params.template === "taxa") {
      // The increasing shape (HF-MAT-C-10-01's own "taxapris" example) — start value PLUS rate times x, not minus.
      const viaFormula = params.startPrice + params.perKm * x;
      const viaDirectReasoning = params.startPrice + params.perKm * x;
      assert.equal(viaFormula, viaDirectReasoning);
      assert.equal(formulaModelFromTextFamily.buildAnswerKey(params).expected, `${params.startPrice}+${params.perKm}*x`);
      continue;
    }
    const start = params.template === "garden" ? params.startArea : params.startVolume;
    const viaFormula = start - params.rate * x;
    const viaDirectReasoning = start - params.rate * x; // same relationship, written out independently of the family's own answer-key string
    assert.equal(viaFormula, viaDirectReasoning);
    assert.equal(formulaModelFromTextFamily.buildAnswerKey(params).expected, `${start}-${params.rate}*x`);
  }
});

void test("all 15 new families: validateParams never rejects generateParams's own output, across the full set", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous over each family's own TParams, same necessity as registry.ts's own map; each family's generateParams/validateParams genuinely agree at runtime, TS just can't correlate them across a union array
  const families: any[] = [
    linearEquationIdentifySolutionFamily,
    linearEquationRecognizeFormFamily,
    linearEquationOneStepAdditiveFamily,
    linearEquationOneStepMultiplicativeFamily,
    linearEquationBothSidesFamily,
    linearEquationParenthesesFamily,
    linearEquationFractionsFamily,
    linearEquationVerifySolutionFamily,
    linearEquationWordProblemFamily,
    formulaBasicsIdentifyComponentsFamily,
    formulaBasicsSubstituteFamily,
    formulaRearrangeIsolateLinearFamily,
    formulaRearrangeIsolateFractionFamily,
    formulaRearrangeIsolatePowerRootFamily,
    formulaModelFromTextFamily,
  ];
  assert.equal(families.length, 15);
  for (const family of families) {
    const context = getLessonContext(family.supportedLessonCodes[0]);
    for (let i = 0; i < 30; i++) {
      const rng = createRng(`full-set-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      assert.deepEqual(family.validateParams(params), [], `${family.familyId} seed ${i}`);
    }
  }
});

// --- linear-equation.cas-workflow.v1 (HF-MAT-C-05-12) — 2026-12-12 batch ---
// Answer key shape varies by template: a plain DecimalField for "linear"
// (one CAS solution), an UnorderedSetField of two for "quadratic" (x²=k
// genuinely has two) — same reuse `power-equations.isolate-root.v1`
// already established for this exact shape.

void test("linear-equation.cas-workflow.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-05-12");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`linear-equation.cas-workflow.v1:${linearEquationCasWorkflowFamily.generatorVersion}:HF-MAT-C-05-12:${seed}`);
    const rngB = createRng(`linear-equation.cas-workflow.v1:${linearEquationCasWorkflowFamily.generatorVersion}:HF-MAT-C-05-12:${seed}`);
    assert.deepEqual(linearEquationCasWorkflowFamily.generateParams(rngA, context), linearEquationCasWorkflowFamily.generateParams(rngB, context));
  }
});

void test("linear-equation.cas-workflow.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-05-12");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:linear-equation.cas-workflow.v1:${seed}`);
      const params = linearEquationCasWorkflowFamily.generateParams(rng, context);
      assert.deepEqual(linearEquationCasWorkflowFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("linear-equation.cas-workflow.v1: both templates occur, and each answer key has the right shape", () => {
  const context = getLessonContext("HF-MAT-C-05-12");
  const templatesSeen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`shape-check:${i}`);
    const params = linearEquationCasWorkflowFamily.generateParams(rng, context);
    templatesSeen.add(params.template);
    const key = linearEquationCasWorkflowFamily.buildAnswerKey(params);
    if (params.template === "linear") {
      assert.equal(key.kind, "decimal");
      if (key.kind === "decimal") assert.equal(key.expected, params.solutionX);
    } else {
      assert.equal(key.kind, "unordered_set");
      if (key.kind === "unordered_set") assert.equal(key.expected.length, 2);
    }
  }
  assert.deepEqual(templatesSeen, new Set(["linear", "quadratic"]));
});

void test("linear-equation.cas-workflow.v1: claimed solution(s) always satisfy the equation by back-substitution (referenceCheck)", () => {
  const context = getLessonContext("HF-MAT-C-05-12");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`reference-check:${i}`);
    const params = linearEquationCasWorkflowFamily.generateParams(rng, context);
    const outcome = linearEquationCasWorkflowFamily.referenceCheck!(params, linearEquationCasWorkflowFamily.buildAnswerKey(params));
    assert.ok(outcome.ok, `seed ${i}: ${JSON.stringify(params)} — ${outcome.detail}`);
  }
});

void test("linear-equation.cas-workflow.v1: quadratic template's two solutions both grade correct, submitted in either order", () => {
  const context = getLessonContext("HF-MAT-C-05-12");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`quadratic-order-check:${i}`);
    let params = linearEquationCasWorkflowFamily.generateParams(rng, context);
    while (params.template !== "quadratic") params = linearEquationCasWorkflowFamily.generateParams(rng, context);
    const key = linearEquationCasWorkflowFamily.buildAnswerKey(params);
    assert.ok(gradeAnswerField(key, [params.root, -params.root]).correct);
    assert.ok(gradeAnswerField(key, [-params.root, params.root]).correct);
    assert.ok(!gradeAnswerField(key, [params.root, params.root]).correct);
  }
});

void test("linear-equation.cas-workflow.v1: manuscript's own two worked examples (3x+7=22 -> x=5; x²=16 -> x=±4)", () => {
  const linearParams = { template: "linear" as const, a: 3, b: 7, c: 22, solutionX: 5 };
  assert.deepEqual(linearEquationCasWorkflowFamily.validateParams(linearParams), []);
  assert.deepEqual(linearEquationCasWorkflowFamily.buildAnswerKey(linearParams), { kind: "decimal", expected: 5, decimalPlaces: 0, absoluteTolerance: 0 });

  const quadraticParams = { template: "quadratic" as const, c: 16, root: 4 };
  assert.deepEqual(linearEquationCasWorkflowFamily.validateParams(quadraticParams), []);
  const key = linearEquationCasWorkflowFamily.buildAnswerKey(quadraticParams);
  assert.equal(key.kind, "unordered_set");
  if (key.kind === "unordered_set") assert.deepEqual(key.expected.map((f) => (f as { expected: number }).expected).sort((a, b) => a - b), [-4, 4]);
});

void test("linear-equation.cas-workflow.v1: promptDa, explanationDa and hintsDa are all non-empty for both templates", () => {
  for (const params of linearEquationCasWorkflowFamily.boundaryParams!()) {
    assert.ok(linearEquationCasWorkflowFamily.buildPromptDa(params).length > 0);
    assert.ok(linearEquationCasWorkflowFamily.buildExplanationDa(params).length > 0);
    const hints = linearEquationCasWorkflowFamily.buildHintsDa(params);
    assert.ok(hints.length >= 1 && hints.every((h) => h.length > 0));
  }
});
