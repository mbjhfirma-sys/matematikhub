import type { questionVersions } from "@/lib/db/schema";
import type {
  EquationTransformAnswerKey,
  ExpressionSimplifyAnswerKey,
  TangentLineAnswerKey,
} from "@/lib/db/schema";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { validateExpressionSimplification } from "@/lib/validation/expression-simplify";

/** Dispatches to the right "reliable subset" validator for this question's
 * activityType — the shared single-LaTeX-string grading path used by every
 * activity type except modelling_task (which has its own three-field
 * validator, see validateModellingTask). Pulled out of practice/actions.ts
 * into its own plain module (not "use server") so mock-exam/actions.ts can
 * reuse it too — a "use server" file can only export async functions, so
 * this synchronous dispatcher couldn't live there directly. */
export function gradeSingleFieldSubmission(question: typeof questionVersions.$inferSelect, latex: string) {
  if (question.activityType === "expression_simplify" || question.activityType === "tangent_line") {
    const answerKey = question.answerKey as ExpressionSimplifyAnswerKey | TangentLineAnswerKey;
    return validateExpressionSimplification({
      studentExpressionLatex: latex,
      targetSimplifiedLatex: answerKey.targetSimplifiedLatex,
    });
  }
  const answerKey = question.answerKey as EquationTransformAnswerKey;
  return validateLinearEquationStep({ studentStepLatex: latex, correctSolutionX: answerKey.solutionX });
}
