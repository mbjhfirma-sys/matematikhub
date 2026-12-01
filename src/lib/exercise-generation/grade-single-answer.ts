import type { LabelSetAnswerKey } from "./families/number-sets-classify";
import { gradeAnswerField, type AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { gradeExactFraction, type ExactFractionAnswerKey } from "@/lib/math/fraction";
import { gradePoint, type PointAnswerKey } from "@/lib/math/point";

/**
 * Extracted out of `actions.ts` (not a "use server" file, since every
 * export from one of those must itself be an async server action — a
 * plain synchronous dispatcher can't live there) so it has a second real
 * caller: `content-hash.ts`'s re-review-on-change detection, which needs
 * to exercise the SAME grading logic a real student submission goes
 * through, not a copy of it, to actually catch a validator change like
 * this session's own "right magnitude, wrong sign" fix.
 */

export type SingleAnswerSubmission = string | number | string[];

export function isLabelSetAnswerKey(key: unknown): key is LabelSetAnswerKey {
  return typeof key === "object" && key !== null && (key as { kind?: unknown }).kind === "label-set";
}

export function isExactFractionAnswerKey(key: unknown): key is ExactFractionAnswerKey {
  return typeof key === "object" && key !== null && (key as { kind?: unknown }).kind === "exact-fraction";
}

export function isPointAnswerKey(key: unknown): key is PointAnswerKey {
  return typeof key === "object" && key !== null && (key as { kind?: unknown }).kind === "point";
}

/** The pure grading dispatch every self-describing answer key goes
 * through — one copy, shared by the stateless preview path, the real
 * persisted path, and the content-hash prober. */
export function gradeSingleAnswerKey(answerKey: unknown, studentValue: SingleAnswerSubmission): { correct: boolean; reason?: string } {
  if (isLabelSetAnswerKey(answerKey)) {
    const submitted = (Array.isArray(studentValue) ? [...studentValue] : []).sort();
    const accepted = [...answerKey.accepted].sort();
    const correct = submitted.length === accepted.length && submitted.every((v, i) => v === accepted[i]);
    return { correct, reason: correct ? undefined : "Vælg alle de talmængder tallet hører til — ikke flere, ikke færre." };
  }
  if (isExactFractionAnswerKey(answerKey)) {
    return gradeExactFraction(answerKey, String(studentValue));
  }
  if (isPointAnswerKey(answerKey)) {
    return gradePoint(answerKey, String(studentValue));
  }
  return gradeAnswerField(answerKey as AnswerField, studentValue);
}
