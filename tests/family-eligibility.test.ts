import { test } from "node:test";
import assert from "node:assert/strict";
import { isFamilyEligibleForLesson } from "../src/lib/exercise-generation/family-eligibility";
import { registerAllFamilies } from "../src/lib/exercise-generation/families/index";
import { hasFamily, getFamily } from "../src/lib/exercise-generation/registry";
import { getLessonContextOrNull } from "../src/lib/exercise-generation/lesson-contexts";
import { DYNAMIC_WIDGET_LESSON_CODES } from "../src/lib/lessons/dynamic-widget-kinds";

/**
 * Independent-audit finding (2026-12-12): `coverage-report.ts` used to
 * decide "this lesson has an approved family" by checking ONLY whether an
 * approved family appeared in the lesson context's own `compatibleFamilyIds`
 * — never checking that family's own `supportedLessonCodes` back. The real
 * runtime resolvers (`instance-store.ts`'s `pickApprovedFamily`/
 * `pickPreviewableFamily`, `preview.ts`, `generate-and-persist.ts`) always
 * checked both. The audit found 36 lessons where this let coverage-report.ts
 * report a family as "approved" for a lesson that family's own
 * `supportedLessonCodes` never actually listed — one of them
 * (HF-MAT-C-24-06) with a real dynamic widget wired, meaning a real student
 * opening that lesson's practice step would have hit a runtime rejection
 * despite the coverage report claiming 8/8 functionally ready for that
 * chapter.
 *
 * This test pins the fix at its root (`isFamilyEligibleForLesson`, now the
 * single mechanism both runtime resolution and coverage reporting go
 * through) rather than re-testing coverage-report.ts's own output: every
 * lesson that actually has a dynamic widget wired — the only lessons where
 * a runtime rejection would ever reach a real student — must have at least
 * one family in its `compatibleFamilyIds` that is both registered and
 * genuinely eligible per `isFamilyEligibleForLesson`.
 */

registerAllFamilies();

test("isFamilyEligibleForLesson: true only when the family's own supportedLessonCodes lists the lesson", () => {
  const family = { supportedLessonCodes: ["HF-MAT-C-01-01", "HF-MAT-C-01-02"] };
  assert.equal(isFamilyEligibleForLesson(family, "HF-MAT-C-01-01"), true);
  assert.equal(isFamilyEligibleForLesson(family, "HF-MAT-C-09-09"), false);
});

test("every widget-wired lesson has a compatible family that is genuinely eligible (supportedLessonCodes includes it), not just approved-in-name", () => {
  const failures: string[] = [];
  for (const catalogueCode of DYNAMIC_WIDGET_LESSON_CODES) {
    const context = getLessonContextOrNull(catalogueCode);
    if (!context) {
      failures.push(`${catalogueCode}: has a dynamic widget wired but no lesson context exists`);
      continue;
    }
    const eligible = context.compatibleFamilyIds.some((familyId) => hasFamily(familyId) && isFamilyEligibleForLesson(getFamily(familyId), catalogueCode));
    if (!eligible) {
      failures.push(
        `${catalogueCode}: widget is wired, but none of its compatibleFamilyIds (${context.compatibleFamilyIds.join(", ")}) actually list it in their own supportedLessonCodes — the runtime would reject every practice attempt`,
      );
    }
  }
  assert.deepEqual(failures, []);
});
