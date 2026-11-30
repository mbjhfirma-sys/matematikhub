import { test } from "node:test";
import assert from "node:assert/strict";
import { validateGraphTaskParameters } from "../src/lib/validation/graph-task";

void test("validateGraphTaskParameters: correct parameters for f(x)=a*x+b through two points", () => {
  assert.equal(
    validateGraphTaskParameters("a*x+b", { a: 2, b: 3 }, [
      { x: 1, y: 5 },
      { x: 3, y: 9 },
    ]),
    true,
  );
});

void test("validateGraphTaskParameters: wrong parameters are rejected", () => {
  assert.equal(
    validateGraphTaskParameters("a*x+b", { a: 1, b: 3 }, [
      { x: 1, y: 5 },
      { x: 3, y: 9 },
    ]),
    false,
  );
});

void test("validateGraphTaskParameters: satisfying only some of the points is not enough", () => {
  assert.equal(
    validateGraphTaskParameters("a*x+b", { a: 2, b: 3 }, [
      { x: 1, y: 5 },
      { x: 3, y: 100 },
    ]),
    false,
  );
});

void test("validateGraphTaskParameters: works for a non-linear template (exponential)", () => {
  // f(x) = q^x with q=2 passes through (0,1) and (2,4).
  assert.equal(
    validateGraphTaskParameters("q^x", { q: 2 }, [
      { x: 0, y: 1 },
      { x: 2, y: 4 },
    ]),
    true,
  );
});

void test("validateGraphTaskParameters: never throws on malformed input", () => {
  assert.doesNotThrow(() => validateGraphTaskParameters("not a valid template )(*&", { a: 1 }, [{ x: 1, y: 1 }]));
  assert.doesNotThrow(() => validateGraphTaskParameters("a*x+b", {}, [{ x: 1, y: 1 }]));
  assert.doesNotThrow(() => validateGraphTaskParameters("a*x+b", { a: NaN }, [{ x: 1, y: 1 }]));
  assert.equal(validateGraphTaskParameters("a*x+b", {}, []), false);
});
