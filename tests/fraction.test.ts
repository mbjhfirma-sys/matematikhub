import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import {
  gcd,
  lcm,
  makeFraction,
  reduceFraction,
  addFractions,
  subtractFractions,
  multiplyFractions,
  divideFractions,
  fractionsEqual,
  leastCommonDenominator,
  formatFraction,
  formatMixedNumber,
  gradeExactFraction,
} from "../src/lib/math/fraction";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { fractionMeaningVisualizeFamily, type FractionMeaningParams } from "../src/lib/exercise-generation/families/fraction-meaning";
import { fractionMeaningIdentifyPartFamily, type IdentifyPartParams } from "../src/lib/exercise-generation/families/fraction-meaning-identify-part";
import { fractionMeaningBuildModelFamily, type BuildModelParams } from "../src/lib/exercise-generation/families/fraction-meaning-build-model";
import { fractionMeaningComplementFamily, type ComplementParams } from "../src/lib/exercise-generation/families/fraction-meaning-complement";
import { fractionMeaningWholeFromPartFamily, type WholeFromPartParams } from "../src/lib/exercise-generation/families/fraction-meaning-whole-from-part";
import { fractionMeaningAppliedProblemFamily, type AppliedProblemParams } from "../src/lib/exercise-generation/families/fraction-meaning-applied-problem";
import { fractionSimplifyReduceFamily, fractionSimplifyExtendFamily } from "../src/lib/exercise-generation/families/fraction-simplify";
import {
  fractionAdditionFamily,
  fractionSubtractionFamily,
  fractionMultiplicationFamily,
  fractionDivisionFamily,
  fractionAdditionChocolateFamily,
  fractionSubtractionCakeFamily,
  fractionMultiplicationGroupsFamily,
  fractionDivisionMeasuringFamily,
} from "../src/lib/exercise-generation/families/fraction-arithmetic";
import { fractionAlgebraSimplifyFamily, fractionAlgebraCancellationFamily } from "../src/lib/exercise-generation/families/fraction-algebra";

/**
 * Coverage for the exact-rational-arithmetic primitives (src/lib/math/
 * fraction.ts) and the 7 HF-MAT-C-02 ("Brøkregning") dynamic families.
 * Mirrors exercise-generation-arithmetic.test.ts's own conventions, with
 * two custom cross-check helpers since this chapter's answer keys split
 * across two different shapes: `RationalField` (value equivalence, for
 * fraction-meaning.visualize.v1, which hasn't taught reduction yet) and
 * `ExactFractionAnswerKey` (exact lowest-terms term match, for the other
 * six, where "reduce it" is the actual skill being tested).
 */

// ---------------------------------------------------------------------------
// src/lib/math/fraction.ts — pure arithmetic primitives
// ---------------------------------------------------------------------------

void test("gcd/lcm: basic identities", () => {
  assert.equal(gcd(12, 18), 6);
  assert.equal(gcd(7, 13), 1);
  assert.equal(gcd(0, 5), 5);
  assert.equal(lcm(4, 6), 12);
  assert.equal(lcm(3, 8), 24);
});

void test("makeFraction: always normalizes to a positive denominator", () => {
  assert.deepEqual(makeFraction(3, -4), { n: -3, d: 4 });
  assert.deepEqual(makeFraction(-3, -4), { n: 3, d: 4 });
  assert.deepEqual(makeFraction(3, 4), { n: 3, d: 4 });
});

void test("reduceFraction: matches the manuscript's own worked examples exactly", () => {
  assert.deepEqual(reduceFraction({ n: 2, d: 4 }), { n: 1, d: 2 });
  assert.deepEqual(reduceFraction({ n: 12, d: 18 }), { n: 2, d: 3 });
  assert.deepEqual(reduceFraction({ n: 42, d: 56 }), { n: 3, d: 4 });
});

void test("addFractions/subtractFractions: matches the manuscript's own worked examples exactly", () => {
  assert.deepEqual(addFractions({ n: 1, d: 6 }, { n: 3, d: 6 }), { n: 2, d: 3 }); // 1/6+3/6=4/6=2/3
  assert.deepEqual(addFractions({ n: 1, d: 2 }, { n: 1, d: 3 }), { n: 5, d: 6 });
  assert.deepEqual(addFractions({ n: 2, d: 3 }, { n: 3, d: 4 }), { n: 17, d: 12 });
  assert.deepEqual(subtractFractions({ n: 6, d: 8 }, { n: 2, d: 8 }), { n: 1, d: 2 });
  assert.deepEqual(subtractFractions({ n: 1, d: 4 }, { n: 3, d: 4 }), { n: -1, d: 2 }); // negative result
});

void test("multiplyFractions/divideFractions: matches the manuscript's own worked examples exactly", () => {
  assert.deepEqual(multiplyFractions({ n: 1, d: 2 }, { n: 2, d: 3 }), { n: 1, d: 3 });
  assert.deepEqual(multiplyFractions({ n: 3, d: 1 }, { n: 2, d: 5 }), { n: 6, d: 5 });
  assert.deepEqual(divideFractions({ n: 1, d: 1 }, { n: 1, d: 4 }), { n: 4, d: 1 });
  assert.deepEqual(divideFractions({ n: 2, d: 3 }, { n: 3, d: 5 }), { n: 10, d: 9 });
});

void test("leastCommonDenominator: uses the LCM, not a naive product (matches the lesson's own taught method)", () => {
  // 1/4 + 1/8's manuscript explanation rescales to 8, not 32.
  assert.equal(leastCommonDenominator({ n: 1, d: 4 }, { n: 1, d: 8 }), 8);
});

void test("formatFraction/formatMixedNumber", () => {
  assert.equal(formatFraction({ n: 3, d: 4 }), "3/4");
  assert.equal(formatFraction({ n: 5, d: 1 }), "5");
  assert.equal(formatMixedNumber({ n: 5, d: 4 }), "1 1/4");
  assert.equal(formatMixedNumber({ n: 10, d: 8 }), "1 1/4");
  assert.equal(formatMixedNumber({ n: 8, d: 8 }), "1");
});

void test("property: reduceFraction's result is always fully reduced and equal in value to the input", () => {
  fc.assert(
    fc.property(
      fc.integer({ min: -200, max: 200 }),
      fc.integer({ min: 1, max: 200 }),
      (n, d) => {
        const reduced = reduceFraction({ n, d });
        assert.equal(gcd(reduced.n, reduced.d), 1);
        assert.ok(fractionsEqual({ n, d }, reduced));
      },
    ),
    { numRuns: 300 },
  );
});

void test("property: addFractions/subtractFractions/multiplyFractions round-trip against decimal arithmetic", () => {
  fc.assert(
    fc.property(
      fc.integer({ min: -30, max: 30 }),
      fc.integer({ min: 1, max: 20 }),
      fc.integer({ min: -30, max: 30 }),
      fc.integer({ min: 1, max: 20 }),
      (an, ad, bn, bd) => {
        const a = { n: an, d: ad };
        const b = { n: bn, d: bd };
        const EPS = 1e-9;
        assert.ok(Math.abs(addFractions(a, b).n / addFractions(a, b).d - (an / ad + bn / bd)) < EPS);
        assert.ok(Math.abs(subtractFractions(a, b).n / subtractFractions(a, b).d - (an / ad - bn / bd)) < EPS);
        assert.ok(Math.abs(multiplyFractions(a, b).n / multiplyFractions(a, b).d - (an / ad) * (bn / bd)) < EPS);
      },
    ),
    { numRuns: 300 },
  );
});

void test("gradeExactFraction: distinguishes 'wrong value' from 'correct value but not fully reduced'", () => {
  const expected = { kind: "exact-fraction" as const, numerator: 1, denominator: 2 };
  assert.deepEqual(gradeExactFraction(expected, "1/2"), { correct: true });
  const unreduced = gradeExactFraction(expected, "2/4");
  assert.equal(unreduced.correct, false);
  assert.match(unreduced.reason ?? "", /ikke forkortet/);
  const wrong = gradeExactFraction(expected, "1/3");
  assert.equal(wrong.correct, false);
  assert.match(wrong.reason ?? "", /ikke korrekt/);
  assert.equal(gradeExactFraction(expected, "not-a-fraction").correct, false);
  assert.equal(gradeExactFraction(expected, "1/0").correct, false);
});

void test("gradeExactFraction: accepts a whole-number result written without a slash", () => {
  assert.deepEqual(gradeExactFraction({ kind: "exact-fraction", numerator: 2, denominator: 1 }, "2"), { correct: true });
});

// ---------------------------------------------------------------------------
// The 7 HF-MAT-C-02 families
// ---------------------------------------------------------------------------

type AnyParams = Record<string, unknown>;

function checkReproducibilityAndDiversity(family: {
  familyId: string;
  generatorVersion: string;
  supportedLessonCodes: readonly string[];
  generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => AnyParams;
  validateParams: (params: AnyParams) => string[];
  buildPromptDa: (params: AnyParams) => string;
  buildExplanationDa: (params: AnyParams) => string;
  buildHintsDa: (params: AnyParams) => string[];
}, minDiversity: number) {
  const catalogueCode = family.supportedLessonCodes[0];
  const context = getLessonContext(catalogueCode);

  void test(`${family.familyId}: same seed reproduces an identical generated instance`, () => {
    for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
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

  void test(`${family.familyId}: promptDa, explanationDa and hintsDa are all non-empty`, () => {
    const rng = createRng(`sync-check:${family.familyId}`);
    const params = family.generateParams(rng, context);
    assert.ok(family.buildPromptDa(params).length > 0);
    assert.ok(family.buildExplanationDa(params).length > 0);
    assert.ok(family.buildHintsDa(params).every((h) => h.length > 0) && family.buildHintsDa(params).length >= 1);
  });
}

// fraction-meaning.visualize.v1 — answer key is a RationalField (value
// equivalence), graded via the existing shared grader.
checkReproducibilityAndDiversity(fractionMeaningVisualizeFamily as never, 10);

void test("fraction-meaning.visualize.v1: answer key grades its own (shadedParts, denominator) as correct", () => {
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`independent-check:fraction-meaning:${i}`);
    const context = getLessonContext("HF-MAT-C-02-01");
    const params = fractionMeaningVisualizeFamily.generateParams(rng, context);
    const key = fractionMeaningVisualizeFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(key, `${params.shadedParts}/${params.denominator}`);
    assert.ok(outcome.correct);
  }
});

/**
 * UNIFIED LEARNING EXPERIENCE directive §10: "correct the improper-
 * fraction explanation/hint where necessary (denominator = parts in ONE
 * whole, not combined parts across multiple wholes)." The manuscript's
 * own 10/8-as-two-pizzas example (denominator=8, shadedParts=10) is the
 * exact case where the old text ("delt i 8 dele i alt") was false: there
 * are 16 total visual slices across the two whole figures FractionBarDiagram
 * renders, not 8 — 8 is the count per whole, which is what the
 * denominator actually means.
 */
void test("fraction-meaning.visualize.v1: a multi-whole instance (shadedParts > denominator) explains the denominator as per-whole, not a combined total", () => {
  const multiWholeParams: FractionMeaningParams = { denominator: 8, shadedParts: 10 };
  const explanation = fractionMeaningVisualizeFamily.buildExplanationDa(multiWholeParams);
  assert.ok(explanation.includes("ÉN hel figur"), `expected the per-whole framing in: ${explanation}`);

  const hints = fractionMeaningVisualizeFamily.buildHintsDa(multiWholeParams);
  assert.ok(
    hints.some((h) => h.includes("ÉN hel figur")),
    `expected the per-whole framing in at least one hint, got: ${JSON.stringify(hints)}`,
  );
});

void test("fraction-meaning.visualize.v1: a single-whole instance (shadedParts <= denominator) keeps the simple framing, no multi-whole caveat", () => {
  const singleWholeParams: FractionMeaningParams = { denominator: 8, shadedParts: 3 };
  const explanation = fractionMeaningVisualizeFamily.buildExplanationDa(singleWholeParams);
  assert.ok(!explanation.includes("ÉN hel figur"), `single-whole case should not need the multi-whole caveat, got: ${explanation}`);
});

void test("fraction-meaning.visualize.v1: real diversity includes a mixed-number case (shadedParts > denominator)", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  let foundMixed = false;
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`mixed-check:${i}`);
    const params = fractionMeaningVisualizeFamily.generateParams(rng, context);
    if (params.shadedParts > params.denominator) foundMixed = true;
  }
  assert.ok(foundMixed, "expected at least one mixed-number instance across 100 seeds");
});

void test("fraction-meaning.visualize.v1: a multi-whole explanation never uses ambiguous mixed-number notation (e.g. '1 1/4'), since mixed numbers aren't introduced in this lesson", () => {
  const multiWholeParams: FractionMeaningParams = { denominator: 4, shadedParts: 5 };
  const explanation = fractionMeaningVisualizeFamily.buildExplanationDa(multiWholeParams);
  assert.ok(!/\d \d+\/\d+/.test(explanation), `expected no ambiguous "whole fraction" mixed-number notation in: ${explanation}`);
});

void test("fraction-meaning.visualize.v1: the prompt uses plural wording ('Figurerne'/'de markerede dele') for a multi-whole instance", () => {
  const multiWholeParams: FractionMeaningParams = { denominator: 4, shadedParts: 5 };
  const prompt = fractionMeaningVisualizeFamily.buildPromptDa(multiWholeParams);
  assert.ok(prompt.includes("Figurerne"), `expected plural "Figurerne" in: ${prompt}`);
});

void test("fraction-meaning.visualize.v1: the prompt keeps singular wording ('Figuren'/'den markerede del') for a single-whole instance", () => {
  const singleWholeParams: FractionMeaningParams = { denominator: 8, shadedParts: 3 };
  const prompt = fractionMeaningVisualizeFamily.buildPromptDa(singleWholeParams);
  assert.ok(prompt.includes("Figuren "), `expected singular "Figuren" in: ${prompt}`);
});

void test("fraction-meaning.visualize.v1: the prompt says 'de markerede dele' (plural) whenever more than one part is marked, even within a single whole figure", () => {
  const singleWholeMultiPart: FractionMeaningParams = { denominator: 6, shadedParts: 3 };
  const prompt = fractionMeaningVisualizeFamily.buildPromptDa(singleWholeMultiPart);
  assert.ok(prompt.includes("de markerede dele"), `3 marked parts calls for plural "de markerede dele", got: ${prompt}`);
  assert.ok(!prompt.includes("den markerede del"), `must not also say singular "den markerede del" when 3 parts are marked: ${prompt}`);
});

void test("fraction-meaning.visualize.v1: the prompt says 'den markerede del' (singular) only when exactly one part is marked", () => {
  const singlePart: FractionMeaningParams = { denominator: 6, shadedParts: 1 };
  const prompt = fractionMeaningVisualizeFamily.buildPromptDa(singlePart);
  assert.ok(prompt.includes("den markerede del"), `exactly 1 marked part calls for singular "den markerede del", got: ${prompt}`);
});

void test("fraction-meaning.visualize.v1: the hint doesn't mention 'flere figurer'/'alle figurerne' for a single-whole instance, where that phrasing doesn't apply", () => {
  const singleWholeParams: FractionMeaningParams = { denominator: 6, shadedParts: 3 };
  const hints = fractionMeaningVisualizeFamily.buildHintsDa(singleWholeParams).join(" ");
  assert.ok(!hints.includes("flere figurer"), `single-whole hint should not mention "flere figurer": ${hints}`);
  assert.ok(!hints.includes("alle figurerne"), `single-whole hint should not mention "alle figurerne": ${hints}`);
});

void test("fraction-meaning.visualize.v1: when the whole figure is marked (shadedParts === denominator), the explanation says so explicitly as one whole", () => {
  const wholeFigureParams: FractionMeaningParams = { denominator: 3, shadedParts: 3 };
  const explanation = fractionMeaningVisualizeFamily.buildExplanationDa(wholeFigureParams);
  assert.ok(explanation.includes("1 hel"), `expected an explicit "whole figure = 1 hel" note in: ${explanation}`);
});

// fraction-meaning.identify-part.v1 (UNIFIED LEARNING EXPERIENCE directive
// §10, Stage 3 curated sequence) — answer key is a DecimalField (a plain
// integer echo of whichever part was asked for).
checkReproducibilityAndDiversity(fractionMeaningIdentifyPartFamily as never, 10);

void test("fraction-meaning.identify-part.v1: never generates an improper fraction (numerator < denominator) — this lesson's visualize family already owns that territory", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`proper-only-check:${i}`);
    const params = fractionMeaningIdentifyPartFamily.generateParams(rng, context);
    assert.ok(params.numerator < params.denominator, `expected a proper fraction, got ${params.numerator}/${params.denominator}`);
  }
});

void test("fraction-meaning.identify-part.v1: real diversity includes both askFor values", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`ask-for-diversity:${i}`);
    seen.add(fractionMeaningIdentifyPartFamily.generateParams(rng, context).askFor);
  }
  assert.deepEqual(seen, new Set(["numerator", "denominator"]));
});

void test("fraction-meaning.identify-part.v1: a variant hint deterministically picks askFor regardless of rng", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 20; i++) {
    const rng = createRng(`variant-numerator:${i}`);
    assert.equal(fractionMeaningIdentifyPartFamily.generateParams(rng, context, undefined, "numerator").askFor, "numerator");
  }
  for (let i = 0; i < 20; i++) {
    const rng = createRng(`variant-denominator:${i}`);
    assert.equal(fractionMeaningIdentifyPartFamily.generateParams(rng, context, undefined, "denominator").askFor, "denominator");
  }
});

void test("fraction-meaning.identify-part.v1: answer key grades the correct part as correct and the other part as incorrect", () => {
  const numeratorParams: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "numerator" };
  const numeratorKey = fractionMeaningIdentifyPartFamily.buildAnswerKey(numeratorParams);
  assert.ok(gradeAnswerField(numeratorKey, "3").correct);
  assert.ok(!gradeAnswerField(numeratorKey, "8").correct);

  const denominatorParams: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "denominator" };
  const denominatorKey = fractionMeaningIdentifyPartFamily.buildAnswerKey(denominatorParams);
  assert.ok(gradeAnswerField(denominatorKey, "8").correct);
  assert.ok(!gradeAnswerField(denominatorKey, "3").correct);
});

void test("fraction-meaning.identify-part.v1: prompt names the actual fraction and explanation names the correct part", () => {
  const params: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "numerator" };
  const prompt = fractionMeaningIdentifyPartFamily.buildPromptDa(params);
  assert.ok(prompt.includes("3") && prompt.includes("8"), `expected the fraction's own numbers in: ${prompt}`);
  const explanation = fractionMeaningIdentifyPartFamily.buildExplanationDa(params);
  assert.ok(explanation.includes("3"), `expected the numerator's value in: ${explanation}`);
});

void test("fraction-meaning.identify-part.v1: the hint varies with askFor for the same fraction, not an identical generic definition dump", () => {
  const numeratorParams: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "numerator" };
  const denominatorParams: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "denominator" };
  const numeratorHints = fractionMeaningIdentifyPartFamily.buildHintsDa(numeratorParams);
  const denominatorHints = fractionMeaningIdentifyPartFamily.buildHintsDa(denominatorParams);
  assert.notDeepStrictEqual(numeratorHints, denominatorHints, "the two askFor variants must not share one identical hint");
});

void test("fraction-meaning.identify-part.v1: the hint points at the already-known number (not the one being asked for), scaffolding toward the answer without stating it", () => {
  const numeratorParams: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "numerator" };
  const numeratorHint = fractionMeaningIdentifyPartFamily.buildHintsDa(numeratorParams).join(" ");
  assert.ok(numeratorHint.includes("8"), `expected the known denominator (8) in the hint: ${numeratorHint}`);

  const denominatorParams: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "denominator" };
  const denominatorHint = fractionMeaningIdentifyPartFamily.buildHintsDa(denominatorParams).join(" ");
  assert.ok(denominatorHint.includes("3"), `expected the known numerator (3) in the hint: ${denominatorHint}`);
});

void test("fraction-meaning.identify-part.v1: the hint never calls the numerator 'det andet tal' (the second number) — it's written first, before the slash", () => {
  const numeratorParams: IdentifyPartParams = { numerator: 3, denominator: 8, askFor: "numerator" };
  const hint = fractionMeaningIdentifyPartFamily.buildHintsDa(numeratorParams).join(" ");
  assert.ok(!hint.includes("Tælleren er det andet tal"), `tælleren is the FIRST number in a written fraction, not "det andet tal": ${hint}`);
});

// fraction-meaning.build-model.v1 (UNIFIED LEARNING EXPERIENCE directive
// §10, Stage 3 — "construct/shade a fraction model") — answer key is a
// DecimalField (the target numerator; the widget submits how many of the
// denominator's equal parts the student shaded).
checkReproducibilityAndDiversity(fractionMeaningBuildModelFamily as never, 10);

void test("fraction-meaning.build-model.v1: never generates an improper fraction (numerator < denominator) — a single-figure model only", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`build-model-proper-only:${i}`);
    const params = fractionMeaningBuildModelFamily.generateParams(rng, context);
    assert.ok(params.numerator < params.denominator, `expected a proper fraction, got ${params.numerator}/${params.denominator}`);
  }
});

void test("fraction-meaning.build-model.v1: answer key grades the target numerator as correct and any other count as incorrect", () => {
  const params: BuildModelParams = { numerator: 3, denominator: 8 };
  const key = fractionMeaningBuildModelFamily.buildAnswerKey(params);
  assert.ok(gradeAnswerField(key, "3").correct);
  assert.ok(!gradeAnswerField(key, "2").correct);
  assert.ok(!gradeAnswerField(key, "8").correct);
});

void test("fraction-meaning.build-model.v1: prompt and explanation both name the actual target fraction", () => {
  const params: BuildModelParams = { numerator: 3, denominator: 8 };
  const prompt = fractionMeaningBuildModelFamily.buildPromptDa(params);
  assert.ok(prompt.includes("3") && prompt.includes("8"), `expected the fraction's own numbers in: ${prompt}`);
  const explanation = fractionMeaningBuildModelFamily.buildExplanationDa(params);
  assert.ok(explanation.includes("3") && explanation.includes("8"), `expected the fraction's own numbers in: ${explanation}`);
});

// fraction-meaning.complement.v1 (UNIFIED LEARNING EXPERIENCE directive
// §10, Stage 3 — "determine the complementary fraction") — answer key is
// a DecimalField (the count of UNshaded parts, i.e. denominator - numerator).
checkReproducibilityAndDiversity(fractionMeaningComplementFamily as never, 10);

void test("fraction-meaning.complement.v1: never generates an improper fraction (numerator < denominator) — the complement only makes sense within one whole", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`complement-proper-only:${i}`);
    const params = fractionMeaningComplementFamily.generateParams(rng, context);
    assert.ok(params.numerator < params.denominator, `expected a proper fraction, got ${params.numerator}/${params.denominator}`);
  }
});

void test("fraction-meaning.complement.v1: answer key grades denominator-minus-numerator as correct, and the numerator itself as incorrect", () => {
  const params: ComplementParams = { numerator: 3, denominator: 8 };
  const key = fractionMeaningComplementFamily.buildAnswerKey(params);
  assert.ok(gradeAnswerField(key, "5").correct);
  assert.ok(!gradeAnswerField(key, "3").correct);
  assert.ok(!gradeAnswerField(key, "8").correct);
});

void test("fraction-meaning.complement.v1: prompt and explanation both name the actual fraction's numbers", () => {
  const params: ComplementParams = { numerator: 3, denominator: 8 };
  const prompt = fractionMeaningComplementFamily.buildPromptDa(params);
  assert.ok(prompt.includes("3") && prompt.includes("8"), `expected the fraction's own numbers in: ${prompt}`);
  const explanation = fractionMeaningComplementFamily.buildExplanationDa(params);
  assert.ok(explanation.includes("5") && explanation.includes("8"), `expected the complement's value in: ${explanation}`);
});

void test("fraction-meaning.complement.v1: explanation uses the Danish singular 'del' (not 'dele') when the complement is exactly 1", () => {
  const params: ComplementParams = { numerator: 7, denominator: 8 };
  const explanation = fractionMeaningComplementFamily.buildExplanationDa(params);
  assert.ok(explanation.includes("1 del "), `expected the singular "1 del " in: ${explanation}`);
  assert.ok(!explanation.includes("1 dele"), `did not expect the plural "1 dele" in: ${explanation}`);
});

void test("fraction-meaning.complement.v1: explanation's determiner stays grammatically correct when the complement is exactly 1 (not the plural 'De resterende' before a singular count)", () => {
  const params: ComplementParams = { numerator: 7, denominator: 8 };
  const explanation = fractionMeaningComplementFamily.buildExplanationDa(params);
  assert.ok(!explanation.includes("De resterende 1 del"), `"De resterende" (plural determiner) does not agree with a singular count of 1 in: ${explanation}`);
});

void test("fraction-meaning.complement.v1: referenceCheck confirms the claimed complement plus the numerator reconstructs the denominator", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`complement-reference-check:${i}`);
    const params = fractionMeaningComplementFamily.generateParams(rng, context);
    const key = fractionMeaningComplementFamily.buildAnswerKey(params);
    const outcome = fractionMeaningComplementFamily.referenceCheck!(params, key);
    assert.ok(outcome.ok, `referenceCheck failed for ${JSON.stringify(params)}: ${outcome.detail}`);
  }
});

// fraction-meaning.whole-from-part.v1 (UNIFIED LEARNING EXPERIENCE
// directive §10, Stage 3 — "determine whole quantities from fractional
// parts") — answer key is a DecimalField (the whole quantity, derived as
// denominator × unitValue).
checkReproducibilityAndDiversity(fractionMeaningWholeFromPartFamily as never, 10);

void test("fraction-meaning.whole-from-part.v1: never generates an improper fraction and always a positive unitValue", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`whole-from-part-proper-only:${i}`);
    const params = fractionMeaningWholeFromPartFamily.generateParams(rng, context);
    assert.ok(params.numerator < params.denominator, `expected a proper fraction, got ${params.numerator}/${params.denominator}`);
    assert.ok(params.unitValue >= 1, `expected a positive unitValue, got ${params.unitValue}`);
  }
});

void test("fraction-meaning.whole-from-part.v1: answer key grades denominator×unitValue as correct, and the shown part value as incorrect", () => {
  const params: WholeFromPartParams = { numerator: 3, denominator: 4, unitValue: 5 };
  const key = fractionMeaningWholeFromPartFamily.buildAnswerKey(params);
  assert.ok(gradeAnswerField(key, "20").correct);
  assert.ok(!gradeAnswerField(key, "15").correct);
});

void test("fraction-meaning.whole-from-part.v1: prompt names the fraction and the part's value; explanation names the whole's value", () => {
  const params: WholeFromPartParams = { numerator: 3, denominator: 4, unitValue: 5 };
  const prompt = fractionMeaningWholeFromPartFamily.buildPromptDa(params);
  assert.ok(prompt.includes("3") && prompt.includes("4") && prompt.includes("15"), `expected the fraction and part value (15) in: ${prompt}`);
  const explanation = fractionMeaningWholeFromPartFamily.buildExplanationDa(params);
  assert.ok(explanation.includes("20"), `expected the whole's value (20) in: ${explanation}`);
});

void test("fraction-meaning.whole-from-part.v1: referenceCheck independently recomputes the whole via division then multiplication", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`whole-from-part-reference-check:${i}`);
    const params = fractionMeaningWholeFromPartFamily.generateParams(rng, context);
    const key = fractionMeaningWholeFromPartFamily.buildAnswerKey(params);
    const outcome = fractionMeaningWholeFromPartFamily.referenceCheck!(params, key);
    assert.ok(outcome.ok, `referenceCheck failed for ${JSON.stringify(params)}: ${outcome.detail}`);
  }
});

// fraction-meaning.applied-problem.v1 (UNIFIED LEARNING EXPERIENCE
// directive §10, Stage 3 — "the applied-problem framing") — answer key
// is a DecimalField (the part's value, derived as numerator × unitValue),
// wrapped in one of a few concrete real-world scenarios.
checkReproducibilityAndDiversity(fractionMeaningAppliedProblemFamily as never, 10);

void test("fraction-meaning.applied-problem.v1: never generates an improper fraction and always a positive unitValue", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`applied-problem-proper-only:${i}`);
    const params = fractionMeaningAppliedProblemFamily.generateParams(rng, context);
    assert.ok(params.numerator < params.denominator, `expected a proper fraction, got ${params.numerator}/${params.denominator}`);
    assert.ok(params.unitValue >= 1, `expected a positive unitValue, got ${params.unitValue}`);
  }
});

void test("fraction-meaning.applied-problem.v1: real diversity includes more than one scenario", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`applied-problem-scenario-diversity:${i}`);
    seen.add(fractionMeaningAppliedProblemFamily.generateParams(rng, context).scenario);
  }
  assert.ok(seen.size >= 2, `expected at least 2 distinct scenarios across 100 seeds, got: ${JSON.stringify([...seen])}`);
});

void test("fraction-meaning.applied-problem.v1: answer key grades numerator×unitValue as correct, and the whole value as incorrect", () => {
  const params: AppliedProblemParams = { numerator: 3, denominator: 4, unitValue: 5, scenario: "class" };
  const key = fractionMeaningAppliedProblemFamily.buildAnswerKey(params);
  assert.ok(gradeAnswerField(key, "15").correct);
  assert.ok(!gradeAnswerField(key, "20").correct);
});

void test("fraction-meaning.applied-problem.v1: every scenario's prompt names the fraction and the whole value; explanation names the part's value", () => {
  for (const scenario of ["class", "recipe", "allowance"] as const) {
    const params: AppliedProblemParams = { numerator: 3, denominator: 4, unitValue: 5, scenario };
    const prompt = fractionMeaningAppliedProblemFamily.buildPromptDa(params);
    assert.ok(prompt.includes("3") && prompt.includes("4") && prompt.includes("20"), `[${scenario}] expected the fraction and whole value (20) in: ${prompt}`);
    const explanation = fractionMeaningAppliedProblemFamily.buildExplanationDa(params);
    assert.ok(explanation.includes("15"), `[${scenario}] expected the part's value (15) in: ${explanation}`);
  }
});

void test("fraction-meaning.applied-problem.v1: explanation uses the Danish singular 'del' (not 'dele') when the numerator is exactly 1", () => {
  const params: AppliedProblemParams = { numerator: 1, denominator: 5, unitValue: 8, scenario: "recipe" };
  const explanation = fractionMeaningAppliedProblemFamily.buildExplanationDa(params);
  assert.ok(explanation.includes("1 del "), `expected the singular "1 del " in: ${explanation}`);
  assert.ok(!explanation.includes("1 dele"), `did not expect the plural "1 dele" in: ${explanation}`);
});

void test("fraction-meaning.applied-problem.v1: referenceCheck independently recomputes the part via division then multiplication", () => {
  const context = getLessonContext("HF-MAT-C-02-01");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`applied-problem-reference-check:${i}`);
    const params = fractionMeaningAppliedProblemFamily.generateParams(rng, context);
    const key = fractionMeaningAppliedProblemFamily.buildAnswerKey(params);
    const outcome = fractionMeaningAppliedProblemFamily.referenceCheck!(params, key);
    assert.ok(outcome.ok, `referenceCheck failed for ${JSON.stringify(params)}: ${outcome.detail}`);
  }
});

// The remaining six families all use ExactFractionAnswerKey — shared
// cross-check helper, graded via gradeExactFraction instead of
// gradeAnswerField.
function checkExactFractionFamily(
  family: {
    familyId: string;
    generatorVersion: string;
    supportedLessonCodes: readonly string[];
    generateParams: (rng: () => number, ctx: ReturnType<typeof getLessonContext>) => AnyParams;
    validateParams: (params: AnyParams) => string[];
    buildPromptDa: (params: AnyParams) => string;
    buildExplanationDa: (params: AnyParams) => string;
    buildHintsDa: (params: AnyParams) => string[];
    buildAnswerKey: (params: AnyParams) => { kind: "exact-fraction"; numerator: number; denominator: number };
  },
  minDiversity: number,
) {
  checkReproducibilityAndDiversity(family, minDiversity);

  void test(`${family.familyId}: answer key is always already in lowest terms`, () => {
    const context = getLessonContext(family.supportedLessonCodes[0]);
    for (let i = 0; i < 100; i++) {
      const rng = createRng(`lowest-terms-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const key = family.buildAnswerKey(params);
      assert.equal(gcd(key.numerator, key.denominator), 1, `${JSON.stringify(key)} is not in lowest terms`);
      assert.ok(key.denominator > 0);
    }
  });

  void test(`${family.familyId}: answer key grades its own exact terms as correct, and an unreduced-but-equal value as incorrect`, () => {
    const context = getLessonContext(family.supportedLessonCodes[0]);
    for (let i = 0; i < 50; i++) {
      const rng = createRng(`independent-check:${family.familyId}:${i}`);
      const params = family.generateParams(rng, context);
      const key = family.buildAnswerKey(params);
      assert.ok(gradeExactFraction(key, `${key.numerator}/${key.denominator}`).correct);
      const unreduced = gradeExactFraction(key, `${key.numerator * 2}/${key.denominator * 2}`);
      assert.equal(unreduced.correct, false);
    }
  });
}

function independentGcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

checkExactFractionFamily(fractionSimplifyReduceFamily as never, 10);

void test("fraction-simplify.reduce.v1: the generated fraction is genuinely reducible (gcd > 1) by construction", () => {
  const context = getLessonContext("HF-MAT-C-02-02");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`reducible-check:${i}`);
    const params = fractionSimplifyReduceFamily.generateParams(rng, context);
    assert.ok(independentGcd(params.numerator, params.denominator) > 1);
  }
});

// Not checkExactFractionFamily: that helper also asserts the answer key is
// in lowest terms, which is false by design here (extending is the exact
// inverse of reducing). checkReproducibilityAndDiversity covers the half
// of it that still applies; lowest-terms-specific correctness is covered
// by the two tests below instead.
checkReproducibilityAndDiversity(fractionSimplifyExtendFamily as never, 10);

void test("fraction-simplify.extend.v1: always a proper fraction extended to a genuine multiple of its own denominator", () => {
  const context = getLessonContext("HF-MAT-C-02-02");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`extend:${i}`);
    const p = fractionSimplifyExtendFamily.generateParams(rng, context);
    assert.ok(p.numerator >= 1 && p.numerator < p.denominator);
    assert.ok(p.targetDenominator > p.denominator);
    assert.equal(p.targetDenominator % p.denominator, 0);
  }
});

void test("fraction-simplify.extend.v1: answer key scales the numerator by the exact same factor as the denominator", () => {
  const key = fractionSimplifyExtendFamily.buildAnswerKey({ numerator: 2, denominator: 5, targetDenominator: 15 });
  assert.deepEqual(key, { kind: "exact-fraction", numerator: 6, denominator: 15 });
});

void test("fraction-simplify.extend.v1: validateParams rejects a target that is not a genuine multiple of the original denominator", () => {
  assert.ok(fractionSimplifyExtendFamily.validateParams({ numerator: 1, denominator: 4, targetDenominator: 6 }).length > 0);
  assert.ok(fractionSimplifyExtendFamily.validateParams({ numerator: 1, denominator: 4, targetDenominator: 4 }).length > 0);
});

void test("fraction-simplify.extend.v1: referenceCheck rejects a claimed answer whose denominator is NOT the required target, even if its value happens to be correct", () => {
  // Simulates a buildAnswerKey bug that forgot to extend (returned the
  // unchanged original fraction) — 2/5 and 6/15 are the same VALUE, so a
  // check that only compares value (not the exact required denominator)
  // would wrongly approve this.
  const outcome = fractionSimplifyExtendFamily.referenceCheck!(
    { numerator: 2, denominator: 5, targetDenominator: 15 },
    { kind: "exact-fraction", numerator: 2, denominator: 5 },
  );
  assert.equal(outcome.ok, false);
});

void test("fraction-simplify.extend.v1: misconception feedback names the target denominator when the student submits the unchanged, un-extended fraction", () => {
  const params = { numerator: 2, denominator: 5, targetDenominator: 15 };
  const feedback = fractionSimplifyExtendFamily.buildMisconceptionFeedbackDa?.(params, "2/5");
  assert.ok(feedback !== undefined);
  assert.ok(feedback!.includes("15"));
});

checkExactFractionFamily(fractionAdditionFamily as never, 10);
checkExactFractionFamily(fractionSubtractionFamily as never, 10);
checkExactFractionFamily(fractionMultiplicationFamily as never, 10);
checkExactFractionFamily(fractionDivisionFamily as never, 10);
checkExactFractionFamily(fractionDivisionMeasuringFamily as never, 10);

void test("fraction-arithmetic.division-measuring.v1: same math as the abstract division family, different wording", () => {
  const context = getLessonContext("HF-MAT-C-02-06");
  const rng = createRng("measuring:1");
  const params = fractionDivisionMeasuringFamily.generateParams(rng, context);
  assert.equal(fractionDivisionMeasuringFamily.validateParams(params).length, 0);
  const key = fractionDivisionMeasuringFamily.buildAnswerKey(params);
  assert.deepEqual(key, fractionDivisionFamily.buildAnswerKey(params));
  const prompt = fractionDivisionMeasuringFamily.buildPromptDa(params).toLowerCase();
  assert.ok(prompt.includes("liter"));
  assert.ok(prompt.includes("glas"));
});

void test("fraction-arithmetic.division-measuring.v1: never promises a whole-number count of glasses (the quotient is usually not one)", () => {
  // buildDivisionCandidate's quotient is the exact rational a/b, which is
  // only a whole number sometimes — a "hvor mange kan du fylde HELT"
  // framing would mismatch its own answer key most of the time.
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`measuring-plausible:${i}`);
    const params = fractionDivisionMeasuringFamily.generateParams(rng, getLessonContext("HF-MAT-C-02-06"));
    const prompt = fractionDivisionMeasuringFamily.buildPromptDa(params).toLowerCase();
    assert.ok(!prompt.includes("fylde helt"), prompt);
  }
});
checkExactFractionFamily(fractionAdditionChocolateFamily as never, 10);
checkExactFractionFamily(fractionSubtractionCakeFamily as never, 10);
checkExactFractionFamily(fractionMultiplicationGroupsFamily as never, 10);

void test("fraction-arithmetic.multiplication-groups.v1: same math as the abstract multiplication family, different wording", () => {
  const context = getLessonContext("HF-MAT-C-02-05");
  const rng = createRng("groups:1");
  const params = fractionMultiplicationGroupsFamily.generateParams(rng, context);
  assert.equal(fractionMultiplicationGroupsFamily.validateParams(params).length, 0);
  const key = fractionMultiplicationGroupsFamily.buildAnswerKey(params);
  assert.deepEqual(key, fractionMultiplicationFamily.buildAnswerKey(params));
  const prompt = fractionMultiplicationGroupsFamily.buildPromptDa(params).toLowerCase();
  assert.ok(prompt.includes("del") || prompt.includes("areal"), prompt);
});

void test("fraction-arithmetic.multiplication-groups.v1: a whole-number first factor never promises a result bounded by one whole", () => {
  // aD===1 means aN is a whole number that can exceed 1 (e.g. 3), so the
  // product with a proper fraction can exceed one whole (3 * 2/5 = 6/5) —
  // the grid/"del af det hele" framing must not be used for this case.
  const params = { aN: 3, aD: 1, bN: 2, bD: 5 };
  const prompt = fractionMultiplicationGroupsFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("del af det hele"), prompt);
  assert.ok(prompt.includes("tilsammen"), prompt);
});

void test("fraction-arithmetic.multiplication-groups.v1: explanation never claims more occupied fields than the grid's own total", () => {
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`groups-fields:${i}`);
    const params = fractionMultiplicationGroupsFamily.generateParams(rng, getLessonContext("HF-MAT-C-02-05"));
    const explanation = fractionMultiplicationGroupsFamily.buildExplanationDa(params);
    const match = explanation.match(/deles det hele i (\d+) lige store felter.*og (\d+) af dem/);
    if (match) {
      const [, total, occupied] = match;
      assert.ok(Number(occupied) <= Number(total), explanation);
    }
  }
});

void test("fraction-arithmetic.addition-chocolate.v1: same math as the abstract addition family, different wording", () => {
  const context = getLessonContext("HF-MAT-C-02-03");
  const rng = createRng("chocolate:1");
  const params = fractionAdditionChocolateFamily.generateParams(rng, context);
  assert.equal(fractionAdditionChocolateFamily.validateParams(params).length, 0);
  const key = fractionAdditionChocolateFamily.buildAnswerKey(params);
  assert.deepEqual(key, fractionAdditionFamily.buildAnswerKey(params));
  assert.ok(fractionAdditionChocolateFamily.buildPromptDa(params).toLowerCase().includes("chokolade"));
});

void test("fraction-arithmetic.addition-chocolate.v1: never cuts a chocolate bar into an awkward prime piece-count (5 or 7), unlike its abstract sibling's own unrestricted 2-9 range", () => {
  const context = getLessonContext("HF-MAT-C-02-03");
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`chocolate-nice-pieces:${i}`);
    const params = fractionAdditionChocolateFamily.generateParams(rng, context);
    assert.ok(params.aD !== 5 && params.aD !== 7, `${JSON.stringify(params)} has an awkward piece count for a real chocolate bar`);
    assert.ok(params.bD !== 5 && params.bD !== 7, `${JSON.stringify(params)} has an awkward piece count for a real chocolate bar`);
  }
});

void test("fraction-arithmetic.subtraction-cake.v1: same math as the abstract subtraction family, different wording", () => {
  const context = getLessonContext("HF-MAT-C-02-04");
  const rng = createRng("cake:1");
  const params = fractionSubtractionCakeFamily.generateParams(rng, context);
  assert.equal(fractionSubtractionCakeFamily.validateParams(params).length, 0);
  const key = fractionSubtractionCakeFamily.buildAnswerKey(params);
  assert.deepEqual(key, fractionSubtractionFamily.buildAnswerKey(params));
  assert.ok(fractionSubtractionCakeFamily.buildPromptDa(params).toLowerCase().includes("kage"));
});

void test("fraction-arithmetic.subtraction-cake.v1: uses singular 'stykke' when removing exactly 1 piece, same denominator", () => {
  const prompt = fractionSubtractionCakeFamily.buildPromptDa({ aN: 3, aD: 4, bN: 1, bD: 4 });
  assert.ok(prompt.includes("1 stykke."), prompt);
  assert.ok(!prompt.includes("1 stykker"), prompt);
});

void test("fraction-arithmetic.subtraction-cake.v1: never generates a negative OR zero difference (unlike its abstract sibling, a real cake can't lose more than it holds, and 'remove every last piece' is a trivial, pointless subtraction question)", () => {
  const context = getLessonContext("HF-MAT-C-02-04");
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`cake-nonneg:${i}`);
    const params = fractionSubtractionCakeFamily.generateParams(rng, context);
    assert.ok(params.aN * params.bD > params.bN * params.aD, `${JSON.stringify(params)} would subtract all or more cake than exists`);
  }
});

void test("fraction-arithmetic.subtraction-cake.v1: validateParams rejects a pair whose difference is zero or negative, matching the generator's own guarantee", () => {
  assert.ok(fractionSubtractionCakeFamily.validateParams({ aN: 3, aD: 4, bN: 3, bD: 4 }).length > 0, "equal operands (zero difference) should be rejected");
  assert.ok(fractionSubtractionCakeFamily.validateParams({ aN: 1, aD: 4, bN: 3, bD: 4 }).length > 0, "negative difference should be rejected");
  assert.equal(fractionSubtractionCakeFamily.validateParams({ aN: 3, aD: 4, bN: 1, bD: 4 }).length, 0, "a genuine positive difference should be accepted");
});

void test("fraction-arithmetic.subtraction-cake.v1: never cuts a cake into an awkward prime piece-count (5 or 7)", () => {
  const context = getLessonContext("HF-MAT-C-02-04");
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`cake-nice-pieces:${i}`);
    const params = fractionSubtractionCakeFamily.generateParams(rng, context);
    assert.ok(params.aD !== 5 && params.aD !== 7, `${JSON.stringify(params)} has an awkward piece count for a real cake`);
    assert.ok(params.bD !== 5 && params.bD !== 7, `${JSON.stringify(params)} has an awkward piece count for a real cake`);
  }
});

void test("fraction-arithmetic.subtraction-cake.v1: generation never exhausts its retry budget, even with two independent rejection filters stacked (non-negative difference AND nice piece count)", () => {
  // Measured regression (independent review's fix pass, 2026-12-16):
  // stacking both filters on top of buildAdditionSubtractionCandidate drops
  // the per-draw success rate low enough that the OTHER families' shared
  // 20-attempt budget threw on ~0.2% of 5000 sampled seeds — a real
  // 1-in-450 unhandled error for a real student. A wider, dedicated budget
  // for this specific generator measured zero failures across 20,000 seeds.
  const context = getLessonContext("HF-MAT-C-02-04");
  for (let i = 0; i < 5000; i++) {
    const rng = createRng(`cake-reliability:${i}`);
    assert.doesNotThrow(() => fractionSubtractionCakeFamily.generateParams(rng, context));
  }
});

void test("fraction-arithmetic.subtraction.v1: a negative result is graded correctly (sign lives on the numerator)", () => {
  const context = getLessonContext("HF-MAT-C-02-04");
  let foundNegative = false;
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`negative-check:${i}`);
    const params = fractionSubtractionFamily.generateParams(rng, context);
    const key = fractionSubtractionFamily.buildAnswerKey(params);
    if (key.numerator < 0) {
      foundNegative = true;
      assert.ok(gradeExactFraction(key, `${key.numerator}/${key.denominator}`).correct);
    }
  }
  assert.ok(foundNegative, "expected at least one negative result across 150 seeds");
});

void test("fraction-arithmetic.multiplication.v1: real diversity includes a whole-number first operand (aD === 1)", () => {
  const context = getLessonContext("HF-MAT-C-02-05");
  let foundWholeOperand = false;
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`whole-operand-check:${i}`);
    const params = fractionMultiplicationFamily.generateParams(rng, context);
    if (params.aD === 1) foundWholeOperand = true;
  }
  assert.ok(foundWholeOperand, "expected at least one whole-number-operand instance across 150 seeds");
});

void test("fraction-arithmetic.division.v1: the divisor is never zero", () => {
  const context = getLessonContext("HF-MAT-C-02-06");
  for (let i = 0; i < 150; i++) {
    const rng = createRng(`nonzero-divisor-check:${i}`);
    const params = fractionDivisionFamily.generateParams(rng, context);
    assert.notEqual(params.bN, 0);
  }
});

checkExactFractionFamily(fractionAlgebraSimplifyFamily as never, 10);

void test("fraction-algebra.simplify.v1: the generated coefficient fraction is genuinely reducible (gcd > 1) by construction", () => {
  const context = getLessonContext("HF-MAT-C-02-07");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`algebra-reducible-check:${i}`);
    const params = fractionAlgebraSimplifyFamily.generateParams(rng, context);
    assert.ok(independentGcd(params.coeffNumerator, params.coeffDenominator) > 1);
  }
});

checkExactFractionFamily(fractionAlgebraCancellationFamily as never, 10);

void test("fraction-algebra.simplify-with-cancellation.v1: the x factor cancels, leaving the reduced coefficient ratio", () => {
  const key = fractionAlgebraCancellationFamily.buildAnswerKey({ coeffA: 6, coeffB: 3 });
  assert.deepEqual(key, { kind: "exact-fraction", numerator: 2, denominator: 1 });
});

void test("fraction-algebra.simplify-with-cancellation.v1: validateParams rejects equal coefficients (degenerates to 1/1)", () => {
  assert.ok(fractionAlgebraCancellationFamily.validateParams({ coeffA: 4, coeffB: 4 }).length > 0);
});

void test("fraction-algebra.simplify-with-cancellation.v1: real diversity across many draws, always properly reduced", () => {
  const context = getLessonContext("HF-MAT-C-02-07");
  for (let i = 0; i < 50; i++) {
    const rng = createRng(`cancellation:${i}`);
    const params = fractionAlgebraCancellationFamily.generateParams(rng, context);
    assert.equal(fractionAlgebraCancellationFamily.validateParams(params).length, 0);
    const key = fractionAlgebraCancellationFamily.buildAnswerKey(params);
    assert.equal(gcd(key.numerator, key.denominator), 1);
  }
});

void test("fraction-algebra.simplify-with-cancellation.v1: prompt never asks the student to write the x-condition into the graded answer field (parseFractionInput would reject it)", () => {
  const prompt = fractionAlgebraCancellationFamily.buildPromptDa({ coeffA: 6, coeffB: 3 }).toLowerCase();
  assert.ok(!prompt.includes("betingelse") && !prompt.includes("x ≠ 0") && !prompt.includes("x≠0"), prompt);
});

void test("fraction-algebra.simplify-with-cancellation.v1: explanation still teaches that x ≠ 0 remains valid even after x cancels away", () => {
  const explanation = fractionAlgebraCancellationFamily.buildExplanationDa({ coeffA: 6, coeffB: 3 });
  assert.ok(explanation.includes("x") && (explanation.includes("0") || explanation.toLowerCase().includes("nul")), explanation);
});

void test("fraction-algebra.simplify-with-cancellation.v1: never repeats an already-coprime pair as a redundant 'N/M = N/M'", () => {
  // coeffA=3, coeffB=2 are already coprime (no numeric factor besides x
  // cancels) — the explanation must state the fraction once, not twice
  // joined by "=" with itself.
  const explanation = fractionAlgebraCancellationFamily.buildExplanationDa({ coeffA: 3, coeffB: 2 });
  assert.ok(!explanation.includes("3/2 = 3/2"), explanation);
});

void test("fraction-algebra.simplify-with-cancellation.v1: prompt's own formatting example never happens to literally be the generated answer", () => {
  // (8x)/(4x) reduces to 2/1 — the exact value the old prompt's own
  // formatting example ('fx "2/1"') used, so this specific instance would
  // have handed the student the answer outright (independent review,
  // 2026-12-16).
  const key = fractionAlgebraCancellationFamily.buildAnswerKey({ coeffA: 8, coeffB: 4 });
  assert.deepEqual(key, { kind: "exact-fraction", numerator: 2, denominator: 1 });
  const prompt = fractionAlgebraCancellationFamily.buildPromptDa({ coeffA: 8, coeffB: 4 });
  assert.ok(!prompt.includes("2/1"), prompt);
});

void test("fraction-algebra.simplify-with-cancellation.v1: property — prompt text never contains the literal reduced answer as a formatting example, across many draws", () => {
  const context = getLessonContext("HF-MAT-C-02-07");
  for (let i = 0; i < 200; i++) {
    const rng = createRng(`cancellation-prompt-leak:${i}`);
    const params = fractionAlgebraCancellationFamily.generateParams(rng, context);
    const key = fractionAlgebraCancellationFamily.buildAnswerKey(params);
    const prompt = fractionAlgebraCancellationFamily.buildPromptDa(params);
    assert.ok(
      !prompt.includes(`${key.numerator}/${key.denominator}`),
      `${JSON.stringify(params)} -> prompt leaked its own answer "${key.numerator}/${key.denominator}": ${prompt}`,
    );
  }
});
