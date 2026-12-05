import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNumberLineMovementPrompt } from "../src/lib/lessons/parse-numberline-prompt";

/**
 * Engineering-efficiency-and-architecture-correction directive §1 — the
 * legacy "numberline" structured_task prompt parser. Real samples pulled
 * directly from the live database (not invented) for the matching cases;
 * the non-matching case is a real sample too (a temperature-reasoning
 * prompt under the same componentKey, with no number-line geometry in it
 * at all).
 */

void test("parseNumberLineMovementPrompt: a real two-move prompt is parsed correctly", () => {
  const result = parseNumberLineMovementPrompt(
    "Start ved -2 på tallinjen. Flyt 9 enheder til højre og derpå 5 til venstre. Skriv de to landingspunkter, og indsæt <, > eller = mellem -2 og -9.",
  );
  assert.deepEqual(result, { start: -2, moves: [9, -5] });
});

void test("parseNumberLineMovementPrompt: both moves to the right", () => {
  const result = parseNumberLineMovementPrompt("Start ved 3 på tallinjen. Flyt 4 enheder til højre og derpå 2 enheder til højre.");
  assert.deepEqual(result, { start: 3, moves: [4, 2] });
});

void test("parseNumberLineMovementPrompt: a differently-worded prompt under the same componentKey returns null, not a guess", () => {
  const result = parseNumberLineMovementPrompt("Temperaturen er -4 °C om morgenen og 7 °C senere. Forklar temperaturstigningen.");
  assert.equal(result, null);
});

void test("parseNumberLineMovementPrompt: unrelated prose returns null", () => {
  assert.equal(parseNumberLineMovementPrompt("Forkort brøken 6/8 så meget som muligt."), null);
});

void test("parseNumberLineMovementPrompt: matching is case-insensitive on direction words", () => {
  const result = parseNumberLineMovementPrompt("Start ved 0 på tallinjen. Flyt 5 enheder til HØJRE og derpå 1 til VENSTRE.");
  assert.deepEqual(result, { start: 0, moves: [5, -1] });
});
