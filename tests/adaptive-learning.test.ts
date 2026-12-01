import { test } from "node:test";
import assert from "node:assert/strict";
import { pickExplanationStrategy } from "../src/lib/exercise-generation/explanation-strategy";
import { prerequisiteRuleFor } from "../src/lib/exercise-generation/misconception";

/**
 * Directive F items 1 and 2's deterministic halves — the explanation-
 * strategy rotation and the prerequisite-redirect map — both pure and
 * DB-free, so independently testable without a database or a real AI
 * call (the AI call itself is exercised in e2e, where the real model
 * actually runs; this file only covers the logic that decides WHICH
 * strategy/rule to use, not the model's own output).
 */

void test("pickExplanationStrategy: never repeats a strategy across the first 7 requests for one instance", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const strategy = pickExplanationStrategy(i);
    assert.ok(!seen.has(strategy), `strategy ${strategy} repeated before all 7 were tried (at index ${i})`);
    seen.add(strategy);
  }
  assert.equal(seen.size, 7);
});

void test("pickExplanationStrategy: wraps around identically after a full rotation", () => {
  for (let i = 0; i < 7; i++) {
    assert.equal(pickExplanationStrategy(i), pickExplanationStrategy(i + 7));
    assert.equal(pickExplanationStrategy(i), pickExplanationStrategy(i + 14));
  }
});

void test("pickExplanationStrategy: the very first request always gets 'simple_language' (the gentlest reframing)", () => {
  assert.equal(pickExplanationStrategy(0), "simple_language");
});

void test("prerequisiteRuleFor: never offers a redirect for an 'uncertain' diagnosis, even for a family that has a rule", () => {
  assert.equal(prerequisiteRuleFor("percentage-calculate.of-quantity.v1", "uncertain"), null);
  assert.equal(prerequisiteRuleFor("interest-formula.capital-growth.v1", "uncertain"), null);
});

void test("prerequisiteRuleFor: returns null for a family with no configured rule, even with 'specific' confidence", () => {
  assert.equal(prerequisiteRuleFor("fraction-arithmetic.addition.v1", "specific"), null);
  assert.equal(prerequisiteRuleFor("power-meaning.evaluate.v1", "specific"), null);
});

void test("prerequisiteRuleFor: returns the configured rule for each of the 5 mapped families, with 'specific' confidence", () => {
  const cases: [string, string][] = [
    ["percentage-calculate.of-quantity.v1", "percentage-basics.convert.v1"],
    ["percentage-change.apply-factor.v1", "percentage-rate.growth-factor.v1"],
    ["interest-formula.capital-growth.v1", "interest-compound.year-by-year.v1"],
    ["interest-formula.find-starting-capital.v1", "interest-compound.year-by-year.v1"],
    ["interest-formula.find-rate.v1", "interest-compound.year-by-year.v1"],
  ];
  for (const [familyId, expectedPrerequisite] of cases) {
    const rule = prerequisiteRuleFor(familyId, "specific");
    assert.ok(rule, `expected a rule for ${familyId}`);
    assert.equal(rule!.prerequisiteFamilyId, expectedPrerequisite);
    assert.ok(rule!.reasonDa.length > 0);
    assert.ok(rule!.prerequisiteCatalogueCode.startsWith("HF-MAT-C-"));
  }
});
