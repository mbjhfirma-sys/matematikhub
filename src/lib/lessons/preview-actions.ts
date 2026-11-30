"use server";

import { validateExpressionSimplification } from "@/lib/validation/expression-simplify";

/**
 * Backs the "W" (symbolic) draft-lesson preview activity with the same real
 * validator practice questions use, rather than a second hand-rolled
 * checker — the preview is a real (if small) piece of mathematics, not a
 * toy. Kept server-side so the compute-engine dependency never reaches the
 * client bundle; the preview only needs a plain correct/not-yet-correct
 * signal, not the full graded ValidationResult taxonomy.
 */
export async function checkPreviewExpression(studentLatex: string, targetLatex: string): Promise<{ correct: boolean }> {
  const outcome = validateExpressionSimplification({
    studentExpressionLatex: studentLatex,
    targetSimplifiedLatex: targetLatex,
  });
  return { correct: outcome.result === "correct" };
}
