import { test } from "node:test";
import assert from "node:assert/strict";
import { getGeneratedExerciseVisualAid } from "../src/components/lessons/generated-exercise-visual-aids";
import { FractionBarDiagram } from "../src/components/lessons/FractionBarDiagram";

void test("fraction-meaning.identify-part.v1: GeneratedNumericExercise's visual-aid dispatch (the component it actually renders through) shows a FractionBarDiagram of the given fraction", () => {
  const element = getGeneratedExerciseVisualAid("fraction-meaning.identify-part.v1", { numerator: 3, denominator: 8 }, false);
  assert.ok(element, "expected a visual aid element, got null");
  assert.strictEqual((element as { type: unknown }).type, FractionBarDiagram);
  const props = (element as { props: { denominator: number; shaded: number } }).props;
  assert.strictEqual(props.denominator, 8);
  assert.strictEqual(props.shaded, 3);
});

void test("fraction-meaning.complement.v1: GeneratedNumericExercise's visual-aid dispatch shows a FractionBarDiagram of the already-marked parts (not the complement answer)", () => {
  const element = getGeneratedExerciseVisualAid("fraction-meaning.complement.v1", { numerator: 5, denominator: 12 }, false);
  assert.ok(element, "expected a visual aid element, got null");
  assert.strictEqual((element as { type: unknown }).type, FractionBarDiagram);
  const props = (element as { props: { denominator: number; shaded: number } }).props;
  assert.strictEqual(props.denominator, 12);
  assert.strictEqual(props.shaded, 5);
});
