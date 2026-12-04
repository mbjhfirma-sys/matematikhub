import { test } from "node:test";
import assert from "node:assert/strict";
import { parseMathText, formatExponentForDisplay } from "../src/lib/math-text/parse-math-text";

/**
 * PLATFORM-WIDE MATHEMATICAL RENDERING OPTIMIZATION directive — coverage
 * for the one safe pattern this pass recognizes (caret exponents) and,
 * just as importantly, for everything it must deliberately leave alone:
 * fractions, dates, prose, and malformed/incomplete caret usage.
 */

void test("parseMathText: plain prose with no math stays a single untouched text segment", () => {
  const segments = parseMathText("Beregn og forkort hvis muligt.");
  assert.deepEqual(segments, [{ type: "text", value: "Beregn og forkort hvis muligt." }]);
});

void test("parseMathText: a simple numeric exponent is recognized", () => {
  const segments = parseMathText("Beregn: 5^2");
  assert.deepEqual(segments, [
    { type: "text", value: "Beregn: " },
    { type: "exponent", base: "5", exponent: "2" },
  ]);
});

void test("parseMathText: a parenthesized negative base is kept intact as the base, not split", () => {
  const segments = parseMathText("(-5)^2");
  assert.deepEqual(segments, [{ type: "exponent", base: "(-5)", exponent: "2" }]);
});

void test("parseMathText: a bare negative exponent (no parens) is recognized", () => {
  const segments = parseMathText("5^-2");
  assert.deepEqual(segments, [{ type: "exponent", base: "5", exponent: "-2" }]);
});

void test("parseMathText: a parenthesized negative exponent is recognized", () => {
  const segments = parseMathText("5^(-2)");
  assert.deepEqual(segments, [{ type: "exponent", base: "5", exponent: "(-2)" }]);
});

void test("parseMathText: single-letter base and exponent (algebraic) are recognized", () => {
  const segments = parseMathText("a^n er et udtryk");
  assert.deepEqual(segments, [
    { type: "exponent", base: "a", exponent: "n" },
    { type: "text", value: " er et udtryk" },
  ]);
});

void test("parseMathText: a brace-wrapped exponent is recognized", () => {
  const segments = parseMathText("x^{2}");
  assert.deepEqual(segments, [{ type: "exponent", base: "x", exponent: "{2}" }]);
});

void test("parseMathText: multiple exponents in the same string are all found", () => {
  const segments = parseMathText("2^1 = 2, 2^0 = 1");
  assert.deepEqual(segments, [
    { type: "exponent", base: "2", exponent: "1" },
    { type: "text", value: " = 2, " },
    { type: "exponent", base: "2", exponent: "0" },
    { type: "text", value: " = 1" },
  ]);
});

void test("parseMathText: a fraction written as a/b is left completely untouched (deliberately not parsed)", () => {
  const segments = parseMathText("1/2 + 1/3 = 5/6");
  assert.deepEqual(segments, [{ type: "text", value: "1/2 + 1/3 = 5/6" }]);
});

void test("parseMathText: a Danish short-form date is left untouched", () => {
  const segments = parseMathText("Mødet er d. 1/2.");
  assert.deepEqual(segments, [{ type: "text", value: "Mødet er d. 1/2." }]);
});

void test("parseMathText: an empty parenthesized or brace exponent never matches", () => {
  assert.deepEqual(parseMathText("5^()"), [{ type: "text", value: "5^()" }]);
  assert.deepEqual(parseMathText("5^{}"), [{ type: "text", value: "5^{}" }]);
});

void test("parseMathText: a trailing bare caret with nothing valid after it is left untouched", () => {
  assert.deepEqual(parseMathText("5^"), [{ type: "text", value: "5^" }]);
});

void test("formatExponentForDisplay: strips one layer of wrapping parens", () => {
  assert.equal(formatExponentForDisplay("(-2)"), "−2");
});

void test("formatExponentForDisplay: strips one layer of wrapping braces", () => {
  assert.equal(formatExponentForDisplay("{2}"), "2");
});

void test("formatExponentForDisplay: a bare negative exponent gets a proper Unicode minus", () => {
  assert.equal(formatExponentForDisplay("-3"), "−3");
});

void test("formatExponentForDisplay: a plain positive exponent is unchanged", () => {
  assert.equal(formatExponentForDisplay("n"), "n");
});

void test("parseMathText: a captured base containing its own caret exponent still finds the inner match when re-parsed (the recursion MathText relies on for nested power-of-a-power cases like '(2^3)^2')", () => {
  const outer = parseMathText("(2^3)^2");
  assert.equal(outer.length, 1);
  assert.deepEqual(outer[0], { type: "exponent", base: "(2^3)", exponent: "2" });
  const inner = parseMathText(outer[0].type === "exponent" ? outer[0].base : "");
  assert.deepEqual(inner, [
    { type: "text", value: "(" },
    { type: "exponent", base: "2", exponent: "3" },
    { type: "text", value: ")" },
  ]);
});
