"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills } from "@/lib/db/schema/lessons";
import { requireUser } from "@/lib/auth/session";
import { requireReviewer } from "@/lib/auth/reviewer";
import { recordPractiseResult } from "@/lib/evidence/recompute";
import { correctRelationship, validateTriangleTaskAnswer, type TriangleTaskGivens, type TriangleSideRole } from "@/lib/validation/triangle-task";
import { validateLinearEquationStep, type LinearEquationParams } from "./families/linear-equation";
import { gradeSingleAnswerKey, type SingleAnswerSubmission } from "./grade-single-answer";
import { classifyMisconception, illustrationKeyForFamily, prerequisiteRuleFor } from "./misconception";
import { getFamilyApprovalStatus } from "./family-approval";
import { decodePreviewInstanceId, resolvePreviewInstance, buildPreviewClientInstance } from "./preview";
import { hasFamily, getFamily } from "./registry";
import {
  getActiveExerciseInstance,
  updateInstanceState,
  completeInstance,
  getInstanceParams,
  getInstanceAnswerKey,
  getInstanceFamilyIdAndParams,
  getInstanceHintUsed,
  getInstanceStudentState,
  type ActiveInstanceResult,
} from "./instance-store";

/**
 * The real student-facing route this is for: a lesson page calls
 * `getOrCreateActiveTriangleInstance` to get a dynamically generated
 * instance (or an honest "not approved yet" result — never silently
 * falling back to static content or a placeholder), then
 * `submitGeneratedTriangleAnswer` for each of the 3 stages exactly like
 * the static `triangle_task` grading already works, just reading/writing
 * `exercise_instances` instead of a fixed `lesson_content_blocks` row.
 */

/**
 * Generic over family — the caller already knows which lesson it's asking
 * about, and the result's `familyId` tells it which widget to render.
 * Used by every family's widget instead of each having its own identical
 * one-line wrapper.
 *
 * The optional `preview` argument is Exercise Studio v2's own entry point:
 * a reviewer previewing a (possibly still-unapproved) family bypasses the
 * normal "only an approved family can be delivered" gate entirely — that
 * gate exists to protect students, not reviewers — and gets back a
 * stateless, non-persisted instance instead of a real database row. Every
 * other exported action below recognizes the resulting instance id and
 * stays stateless too, so a preview never touches `exercise_instances` or
 * a student's mastery evidence.
 */
export async function getOrCreateActiveInstance(
  catalogueCode: string,
  preview?: { familyId: string; seed: string },
): Promise<ActiveInstanceResult> {
  if (preview) {
    await requireReviewer();
    return { status: "active", instance: buildPreviewClientInstance({ familyId: preview.familyId, catalogueCode, seed: preview.seed }) };
  }
  const user = await requireUser();
  return getActiveExerciseInstance(user.id, catalogueCode);
}

export async function markGeneratedHintUsed(instanceId: string): Promise<void> {
  if (decodePreviewInstanceId(instanceId)) {
    await requireReviewer();
    return; // nothing is persisted for a stateless preview — hint usage has no mastery consequence to record
  }
  const user = await requireUser();
  await updateInstanceState(instanceId, user.id, { hintUsed: true });
}

async function getSkillIdForLesson(lessonId: string): Promise<string | null> {
  const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lessonId)).limit(1);
  return skill?.id ?? null;
}

/**
 * The deterministic, free half of the intelligent feedback loop (master
 * prompt §1) — only computed from the SECOND consecutive wrong attempt
 * onward, since a single wrong answer is "insufficient evidence" of a
 * real misunderstanding (could be a typo). The personalized AI paragraph
 * is a separate, explicitly requested step (`requestRemediationExplanation`
 * in `ai-remediation.ts`), not triggered here.
 */
export type PrerequisiteOffer = {
  catalogueCode: string;
  lessonId: string;
  lessonTitleDa: string;
  reasonDa: string;
};

export type RemediationPayload = {
  misconceptionLabel: string;
  misconceptionConfidence: "specific" | "uncertain";
  illustrationKey: string | null;
  attemptNumber: number;
  prerequisiteOffer: PrerequisiteOffer | null;
};

function getWrongAttempts(studentState: Record<string, unknown>): number {
  return typeof studentState.wrongAttempts === "number" ? studentState.wrongAttempts : 0;
}

/**
 * Directive F item 2 — only offers a detour when (a) the misconception is
 * confirmed, not a guess (`prerequisiteRuleFor` itself already enforces
 * this), and (b) the prerequisite family is actually APPROVED for real
 * students — a detour into an unreviewed family would be worse than no
 * detour at all. Returns null for either "no rule" or "not approved yet",
 * indistinguishably — the caller doesn't need to tell those apart.
 */
async function buildPrerequisiteOffer(familyId: string, confidence: "specific" | "uncertain"): Promise<PrerequisiteOffer | null> {
  const rule = prerequisiteRuleFor(familyId, confidence);
  if (!rule) return null;
  const status = await getFamilyApprovalStatus(rule.prerequisiteFamilyId, rule.prerequisiteGeneratorVersion);
  if (status !== "approved") return null;
  const [lesson] = await db.select({ id: lessons.id, titleDa: lessons.titleDa }).from(lessons).where(eq(lessons.catalogueCode, rule.prerequisiteCatalogueCode)).limit(1);
  if (!lesson) return null;
  return { catalogueCode: rule.prerequisiteCatalogueCode, lessonId: lesson.id, lessonTitleDa: lesson.titleDa, reasonDa: rule.reasonDa };
}

export type SubmitGeneratedTriangleAnswerInput =
  | { step: "identify"; value: TriangleSideRole }
  | { step: "relationship"; value: "sin" | "cos" | "tan" }
  | { step: "calculate"; value: string };

function isTriangleStepCorrect(params: TriangleTaskGivens, answer: SubmitGeneratedTriangleAnswerInput): boolean {
  if (answer.step === "identify") return answer.value === params.unknownSideRole;
  if (answer.step === "relationship") return answer.value === correctRelationship(params.knownSideRole, params.unknownSideRole);
  return validateTriangleTaskAnswer(params, parseFloat(answer.value.replace(",", ".")));
}

export async function submitGeneratedTriangleAnswer(
  instanceId: string,
  answer: SubmitGeneratedTriangleAnswerInput,
): Promise<{ step: SubmitGeneratedTriangleAnswerInput["step"]; isCorrect: boolean; isComplete: boolean; explanationDa?: string }> {
  const previewSpec = decodePreviewInstanceId(instanceId);
  if (previewSpec) {
    await requireReviewer();
    const { family, params } = resolvePreviewInstance<TriangleTaskGivens>(previewSpec);
    const isCorrect = isTriangleStepCorrect(params, answer);
    if (!isCorrect || answer.step !== "calculate") {
      return { step: answer.step, isCorrect, isComplete: false };
    }
    return { step: answer.step, isCorrect: true, isComplete: true, explanationDa: family.buildExplanationDa(params) };
  }

  const user = await requireUser();
  const params = (await getInstanceParams(instanceId, user.id)) as TriangleTaskGivens;
  const isCorrect = isTriangleStepCorrect(params, answer);

  if (!isCorrect) {
    return { step: answer.step, isCorrect: false, isComplete: false };
  }

  if (answer.step === "identify") {
    await updateInstanceState(instanceId, user.id, { stage: "relationship" });
    return { step: answer.step, isCorrect: true, isComplete: false };
  }
  if (answer.step === "relationship") {
    await updateInstanceState(instanceId, user.id, { stage: "calculate" });
    return { step: answer.step, isCorrect: true, isComplete: false };
  }

  const hintUsed = await getInstanceHintUsed(instanceId, user.id);
  const { explanationDa, lessonId } = await completeInstance(instanceId, user.id, 1, 1);
  const skillId = await getSkillIdForLesson(lessonId);
  if (skillId) await recordPractiseResult(user.id, skillId, hintUsed);

  return { step: answer.step, isCorrect: true, isComplete: true, explanationDa };
}

export type GeneratedEquationStep = { stepNumber: number; latex: string; result: ReturnType<typeof validateLinearEquationStep>["result"]; detailDa: string };

/**
 * Mirrors `content-block-actions.ts`'s own `equation_steps` case — grades
 * each submitted line independently against the instance's own solutionX
 * (never against the previous line), reusing the identical validator. The
 * full transcript of past attempts lives in `studentState.steps`, so a mid-
 * exercise refresh resumes with every prior line still shown, not just the
 * completion flag.
 */
// The validator only knows the submitted line's own root count and root
// value (never the previous line's structure). "invalid_transformation"
// (more than one root — the equation is no longer linear) is a verified
// structural fact, so it's reported as "specific". "arithmetic_slip" (one
// root, just the wrong one) cannot actually rule out a one-sided-operation
// mistake — its label says so honestly instead of naming a cause the
// classifier never verified, and it's reported as "uncertain".
const EQUATION_STEP_MISCONCEPTION_LABELS: Partial<Record<ReturnType<typeof validateLinearEquationStep>["result"], { label: string; confidence: "specific" | "uncertain" }>> = {
  arithmetic_slip: {
    label: "Linjen har kun én løsning, men ikke den rigtige — tjek både om du har udført den samme operation på BEGGE sider, og om selve udregningen er korrekt.",
    confidence: "uncertain",
  },
  invalid_transformation: {
    label: "Denne omskrivning giver ikke længere den samme ligning — det sker typisk, hvis en operation ikke er udført ens på begge sider.",
    confidence: "specific",
  },
  uncertain: {
    label: "Linjen kunne ikke tolkes som et gyldigt udtryk med et lighedstegn — skriv den om med '=' og tjek notationen.",
    confidence: "uncertain",
  },
};

export async function submitGeneratedEquationStep(
  instanceId: string,
  stepLatex: string,
  hintUsed: boolean,
): Promise<{
  result: ReturnType<typeof validateLinearEquationStep>["result"];
  detailDa: string;
  isComplete: boolean;
  explanationDa?: string;
  remediation?: RemediationPayload;
}> {
  const previewSpec = decodePreviewInstanceId(instanceId);
  if (previewSpec) {
    await requireReviewer();
    const { family, params } = resolvePreviewInstance<LinearEquationParams>(previewSpec);
    const outcome = validateLinearEquationStep({ studentStepLatex: stepLatex, correctSolutionX: params.solutionX });
    const isComplete = outcome.result === "correct";
    return { result: outcome.result, detailDa: outcome.detailDa, isComplete, explanationDa: isComplete ? family.buildExplanationDa(params) : undefined };
  }

  const user = await requireUser();
  const params = (await getInstanceParams(instanceId, user.id)) as LinearEquationParams;
  const outcome = validateLinearEquationStep({ studentStepLatex: stepLatex, correctSolutionX: params.solutionX });
  const isComplete = outcome.result === "correct";

  const priorState = await getInstanceStudentState(instanceId, user.id);
  const priorSteps = Array.isArray(priorState.steps) ? (priorState.steps as GeneratedEquationStep[]) : [];
  const steps: GeneratedEquationStep[] = [
    ...priorSteps,
    { stepNumber: priorSteps.length + 1, latex: stepLatex, result: outcome.result, detailDa: outcome.detailDa },
  ];

  if (hintUsed) await updateInstanceState(instanceId, user.id, { hintUsed: true });

  // "valid_incomplete" is a correct move that just isn't the final answer
  // yet — not evidence of a misunderstanding, so it never counts toward
  // the remediation escalation.
  const isWrongStep = outcome.result === "arithmetic_slip" || outcome.result === "invalid_transformation" || outcome.result === "uncertain";
  const wrongAttempts = isWrongStep ? getWrongAttempts(priorState) + 1 : getWrongAttempts(priorState);

  if (!isComplete) {
    await updateInstanceState(instanceId, user.id, { studentState: { steps, wrongAttempts } });
    let remediation: RemediationPayload | undefined;
    if (isWrongStep && wrongAttempts >= 2) {
      const classification = EQUATION_STEP_MISCONCEPTION_LABELS[outcome.result];
      remediation = {
        misconceptionLabel: classification?.label ?? outcome.detailDa,
        misconceptionConfidence: classification?.confidence ?? "uncertain",
        illustrationKey: illustrationKeyForFamily("linear-equation.two-step.v1"),
        attemptNumber: wrongAttempts,
        prerequisiteOffer: await buildPrerequisiteOffer("linear-equation.two-step.v1", classification?.confidence ?? "uncertain"),
      };
    }
    return { result: outcome.result, detailDa: outcome.detailDa, isComplete: false, remediation };
  }

  await updateInstanceState(instanceId, user.id, { studentState: { steps, wrongAttempts } });
  const finalHintUsed = hintUsed || (await getInstanceHintUsed(instanceId, user.id));
  const { explanationDa, lessonId } = await completeInstance(instanceId, user.id, 1, 1);
  const skillId = await getSkillIdForLesson(lessonId);
  if (skillId) await recordPractiseResult(user.id, skillId, finalHintUsed || wrongAttempts >= 2);

  return { result: outcome.result, detailDa: outcome.detailDa, isComplete: true, explanationDa };
}

/**
 * Generic over any family whose answer key is self-describing — either a
 * plain `AnswerField` (`answer-kinds.ts`'s existing decimal/rational/etc.
 * grader, reused as-is) or a `LabelSetAnswerKey` (exact-set comparison,
 * for multi-select families like number-sets.classify.v1). No family-
 * specific code lives here: a new single-answer family needs nothing more
 * than a correct `buildAnswerKey`, not a new submit function, which is
 * exactly why this one function serves 6 of this chapter's 7 new families
 * (triangle_task and equation_steps keep their own multi-stage actions
 * above, since their interactions genuinely have more than one step).
 */
export async function submitGeneratedSingleAnswer(
  instanceId: string,
  studentValue: SingleAnswerSubmission,
  hintUsed: boolean,
): Promise<{ correct: boolean; reason?: string; isComplete: boolean; explanationDa?: string; remediation?: RemediationPayload }> {
  const previewSpec = decodePreviewInstanceId(instanceId);
  if (previewSpec) {
    await requireReviewer();
    const { family, params } = resolvePreviewInstance(previewSpec);
    const answerKey = family.buildAnswerKey(params);
    const outcome = gradeSingleAnswerKey(answerKey, studentValue);
    if (!outcome.correct) {
      // Previews never accumulate wrongAttempts (stateless) or trigger
      // remediation — a reviewer testing a family shouldn't see or pay for
      // the student-facing escalation path (master prompt §8).
      const specific = family.buildMisconceptionFeedbackDa?.(params, studentValue);
      return { correct: false, reason: specific ?? outcome.reason, isComplete: false };
    }
    return { correct: true, isComplete: true, explanationDa: family.buildExplanationDa(params) };
  }

  const user = await requireUser();
  const answerKey = await getInstanceAnswerKey(instanceId, user.id);
  const outcome = gradeSingleAnswerKey(answerKey, studentValue);

  if (hintUsed) await updateInstanceState(instanceId, user.id, { hintUsed: true });

  if (!outcome.correct) {
    const { familyId, params } = await getInstanceFamilyIdAndParams(instanceId, user.id);
    const specific = hasFamily(familyId) ? getFamily(familyId).buildMisconceptionFeedbackDa?.(params, studentValue) : undefined;

    const priorState = await getInstanceStudentState(instanceId, user.id);
    const wrongAttempts = getWrongAttempts(priorState) + 1;
    await updateInstanceState(instanceId, user.id, { studentState: { ...priorState, wrongAttempts } });

    let remediation: RemediationPayload | undefined;
    if (wrongAttempts >= 2) {
      const assessment = classifyMisconception(specific, outcome.reason);
      remediation = {
        misconceptionLabel: assessment.label,
        misconceptionConfidence: assessment.confidence,
        illustrationKey: illustrationKeyForFamily(familyId),
        attemptNumber: wrongAttempts,
        prerequisiteOffer: await buildPrerequisiteOffer(familyId, assessment.confidence),
      };
    }

    return { correct: false, reason: specific ?? outcome.reason, isComplete: false, remediation };
  }

  const priorState = await getInstanceStudentState(instanceId, user.id);
  const neededRemediation = getWrongAttempts(priorState) >= 2;
  const finalHintUsed = hintUsed || (await getInstanceHintUsed(instanceId, user.id));
  const { explanationDa, lessonId } = await completeInstance(instanceId, user.id, 1, 1);
  const skillId = await getSkillIdForLesson(lessonId);
  if (skillId) await recordPractiseResult(user.id, skillId, finalHintUsed || neededRemediation);

  return { correct: true, isComplete: true, explanationDa };
}

