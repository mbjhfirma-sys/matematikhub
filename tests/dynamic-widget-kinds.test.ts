import { test } from "node:test";
import assert from "node:assert/strict";
import { widgetKindForFamily, DYNAMIC_WIDGET_KIND_BY_FAMILY } from "../src/lib/lessons/dynamic-widget-kinds";

void test("widgetKindForFamily: returns null for a family with no registered widget kind", () => {
  assert.equal(widgetKindForFamily("no-such-family.v1"), null);
});

void test("widgetKindForFamily: returns the configured kind for a known curated-sequence family", () => {
  assert.equal(widgetKindForFamily("fraction-meaning.identify-part.v1"), "numeric");
  assert.equal(widgetKindForFamily("fraction-meaning.visualize.v1"), "fraction");
});

void test("DYNAMIC_WIDGET_KIND_BY_FAMILY: every entry is a real, non-empty family id mapped to a real kind", () => {
  for (const [familyId, kind] of Object.entries(DYNAMIC_WIDGET_KIND_BY_FAMILY)) {
    assert.ok(familyId.length > 0);
    assert.equal(widgetKindForFamily(familyId), kind);
  }
});
