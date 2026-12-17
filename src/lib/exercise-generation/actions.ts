"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills } from "@/lib/db/schema/lessons";
import { requireUser } from "@/lib/auth/session";
import { requireReviewer } from "@/lib/auth/reviewer";
import { recordPractiseResult, recordDemonstrateResult } from "@/lib/evidence/recompute";
import { correctRelationship, validateTriangleTaskAnswer, type TriangleTaskGivens, type TriangleSideRole } from "@/lib/validation/triangle-task";
import { validateLinearEquationStep, type LinearEquationParams } from "./families/linear-equation";
import { gradeSingleAnswerKey, type SingleAnswerSubmission } from "./grade-single-answer";
import { classifyMisconception, illustrationKeyForFamily, prerequisiteRuleFor } from "./misconception";
import { getFamilyApprovalStatus } from "./family-approval";
import { getOwnOpenPracticeRoundForLesson } from "@/lib/lessons/practice-round-service";
import { decodePreviewInstanceId, resolvePreviewInstance, buildPreviewClientInstance } from "./preview";
import { hasFamily, getFamily } from "./registry";
import { misconceptionOccurrences } from "@/lib/db/schema/misconception-log";
import {
  getActiveExerciseInstance,
  getLessonIdByCatalogueCode,
  updateInstanceState,
  completeInstance,
  getInstanceParams,
  getInstanceAnswerKey,
  getInstanceFamilyIdAndParams,
  getInstanceHintUsed,
  getInstanceStudentState,
  getInstanceMode,
  getInstanceLessonId,
  getInstanceStage,
  replaceWithFreshInstance,
  type ActiveInstanceResult,
  type ClientExerciseInstance,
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
  mode: "practise" | "demonstrate" = "practise",
  // Release-gate directive §1 — only ever supplied by a round-aware
  // caller (PracticeSession's widgets). Verified server-side against the
  // requesting user before use: a client could in principle call this
  // server action directly with an arbitrary id, and an unverified id
  // would let that request claim one of its own exercise instances into
  // someone else's round. Never trusted on its own.
  practiceRoundId?: string,
): Promise<ActiveInstanceResult> {
  if (preview) {
    await requireReviewer();
    return { status: "active", instance: buildPreviewClientInstance({ familyId: preview.familyId, catalogueCode, seed: preview.seed }) };
  }
  const user = await requireUser();
  if (practiceRoundId) {
    // Release-safety preflight §2 — ownership alone isn't enough: the
    // round must also belong to THIS lesson and still be open, or a
    // client-supplied id could claim an instance for one lesson into a
    // round for another, or into a round whose results are already
    // frozen. A practice round is only ever meaningful in practise mode.
    if (mode !== "practise") throw new Error("a practice round id is only valid in practise mode");
    const lessonId = await getLessonIdByCatalogueCode(catalogueCode);
    await getOwnOpenPracticeRoundForLesson(practiceRoundId, user.id, lessonId);
  }
  return getActiveExerciseInstance(user.id, catalogueCode, mode, practiceRoundId);
}

/**
 * Independent-demonstration evidence helper, shared by the two submit
 * actions below that cover the brief's named verification domains
 * (arithmetic/fractions/percentages/functions via submitGeneratedSingleAnswer,
 * equations via submitGeneratedEquationStep). Mode and "was this instance
 * assisted" both come from server-held state (the instance's own persisted
 * `mode` column, and hint/remediation flags this request already computed)
 * — never from a client-supplied flag, so a request can't claim
 * independence it didn't earn. Once assisted, a demonstrate-mode attempt
 * is recorded as supported practice instead, per the brief's explicit
 * "that attempt must then be classified appropriately as supported
 * learning" rule.
 */
async function recordInstanceEvidence(
  userId: string,
  skillId: string | null,
  instanceId: string,
  mode: "practise" | "demonstrate",
  wasAssisted: boolean,
  isCorrect: boolean,
): Promise<void> {
  if (!skillId) return;
  if (mode === "demonstrate" && !wasAssisted) {
    await recordDemonstrateResult(userId, skillId, instanceId, isCorrect);
    return;
  }
  if (isCorrect) await recordPractiseResult(userId, skillId, wasAssisted);
}

export async function markGeneratedHintUsed(instanceId: string): Promise<void> {
  if (decodePreviewInstanceId(instanceId)) {
    await requireReviewer();
    return; // nothing is persisted for a stateless preview — hint usage has no mastery consequence to record
  }
  const user = await requireUser();
  await updateInstanceState(instanceId, user.id, { hintUsed: true });
}

/**
 * Durably logs a real (non-preview) remediation moment — the "Mine fejl"
 * feature's read model. Only ever called with a `remediation` that was
 * actually just computed for the live response, so a row always reflects
 * what the student was really shown, never a re-derivation. No new
 * generation or grading happens here; it is purely an additional write
 * beside the existing `updateInstanceState` call at each site.
 */
async function logMisconceptionOccurrence(userId: string, instanceId: string, remediation: RemediationPayload): Promise<void> {
  await db.insert(misconceptionOccurrences).values({
    userId,
    exerciseInstanceId: instanceId,
    misconceptionLabel: remediation.misconceptionLabel,
    misconceptionConfidence: remediation.misconceptionConfidence,
    attemptNumber: remediation.attemptNumber,
  });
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
  // Trusted server-side state transition (critical integration audit
  // section 7): the persisted stage is the authority on which step this
  // student is actually on, never the client-supplied `answer.step` alone
  // — without this, a submission could jump straight to "calculate" and
  // skip the identify/relationship steps' own verification entirely.
  const currentStage = await getInstanceStage(instanceId, user.id);
  if (answer.step !== currentStage) {
    throw new Error(`out-of-order submission: instance is at stage "${currentStage}", received a submission for step "${answer.step}"`);
  }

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
  const { explanationDa, lessonId, alreadyComplete } = await completeInstance(instanceId, user.id, 1, 1);
  const skillId = await getSkillIdForLesson(lessonId);
  if (skillId && !alreadyComplete) await recordPractiseResult(user.id, skillId, hintUsed);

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
  priorWrongAttempts = 0,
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
    if (isComplete) {
      return { result: outcome.result, detailDa: outcome.detailDa, isComplete: true, explanationDa: family.buildExplanationDa(params) };
    }
    // Preview is stateless (no exercise_instances row, so no DB-tracked
    // wrongAttempts) — the client passes its own running count instead,
    // so a reviewer can still see the SAME free, deterministic
    // misconception ladder a real student would (student-facing
    // integration audit item: "mistake-specific illustrations" must be
    // demonstrable through the normal lesson pages' preview). The paid
    // AI-explanation step stays disabled for preview regardless
    // (ai-remediation.ts's own decodePreviewInstanceId check, unchanged)
    // — never spend a real API call on a reviewer's test click.
    const isWrongStep = outcome.result === "arithmetic_slip" || outcome.result === "invalid_transformation" || outcome.result === "uncertain";
    const wrongAttempts = isWrongStep ? priorWrongAttempts + 1 : priorWrongAttempts;
    let remediation: RemediationPayload | undefined;
    if (isWrongStep && wrongAttempts >= 2) {
      const classification = EQUATION_STEP_MISCONCEPTION_LABELS[outcome.result];
      remediation = {
        misconceptionLabel: classification?.label ?? outcome.detailDa,
        misconceptionConfidence: classification?.confidence ?? "uncertain",
        illustrationKey: illustrationKeyForFamily("linear-equation.two-step.v1"),
        attemptNumber: wrongAttempts,
        prerequisiteOffer: null, // suppressed in preview — see submitGeneratedSingleAnswer's own comment
      };
    }
    return { result: outcome.result, detailDa: outcome.detailDa, isComplete: false, remediation };
  }

  const user = await requireUser();
  const params = (await getInstanceParams(instanceId, user.id)) as LinearEquationParams;
  const outcome = validateLinearEquationStep({ studentStepLatex: stepLatex, correctSolutionX: params.solutionX });
  const isComplete = outcome.result === "correct";
  const mode = await getInstanceMode(instanceId, user.id);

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
    // Same independent-assessment gate as submitGeneratedSingleAnswer —
    // see its comment for why this is keyed off mode+hintUsed rather than
    // a client-supplied flag.
    const withholdRemediation = mode === "demonstrate" && !hintUsed;
    let remediation: RemediationPayload | undefined;
    if (isWrongStep && wrongAttempts >= 2 && !withholdRemediation) {
      const classification = EQUATION_STEP_MISCONCEPTION_LABELS[outcome.result];
      remediation = {
        misconceptionLabel: classification?.label ?? outcome.detailDa,
        misconceptionConfidence: classification?.confidence ?? "uncertain",
        illustrationKey: illustrationKeyForFamily("linear-equation.two-step.v1"),
        attemptNumber: wrongAttempts,
        prerequisiteOffer: await buildPrerequisiteOffer("linear-equation.two-step.v1", classification?.confidence ?? "uncertain"),
      };
      await logMisconceptionOccurrence(user.id, instanceId, remediation);
    }
    if (isWrongStep && mode === "demonstrate" && !hintUsed) {
      const lessonId = await getInstanceLessonId(instanceId, user.id);
      const skillId = await getSkillIdForLesson(lessonId);
      await recordInstanceEvidence(user.id, skillId, instanceId, mode, false, false);
    }
    return { result: outcome.result, detailDa: outcome.detailDa, isComplete: false, remediation };
  }

  await updateInstanceState(instanceId, user.id, { studentState: { steps, wrongAttempts } });
  const finalHintUsed = hintUsed || (await getInstanceHintUsed(instanceId, user.id));
  const { explanationDa, lessonId, alreadyComplete } = await completeInstance(instanceId, user.id, 1, 1);
  const skillId = await getSkillIdForLesson(lessonId);
  if (!alreadyComplete) {
    // Same reasoning as submitGeneratedSingleAnswer: `wrongAttempts >= 2`
    // only means something was withheld in practise mode. In demonstrate
    // mode, honest wrong steps followed by a correct one — with no hint
    // ever requested — is still a genuinely independent completion.
    const wasAssisted = finalHintUsed || (mode !== "demonstrate" && wrongAttempts >= 2);
    await recordInstanceEvidence(user.id, skillId, instanceId, mode, wasAssisted, true);
  }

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
  priorWrongAttempts = 0,
  // Independent code review finding: only GeneratedNumericExercise and
  // GeneratedFractionExercise (the plan's own named "one real content
  // gap") actually swap their local instance state to a returned
  // replacementInstance. Every other single-answer widget above still
  // calls this same shared action but does not read that field — making
  // replacement unconditional here would silently abandon their instance
  // and generate an orphaned replacement no one would ever see or answer,
  // a real regression for those widgets, not a fix. Defaults to false
  // (today's exact existing behavior, for every caller that doesn't pass
  // true) so this stays an explicit opt-in, not a platform-wide change.
  autoReplaceOnWrongAnswer = false,
): Promise<{
  correct: boolean;
  reason?: string;
  isComplete: boolean;
  explanationDa?: string;
  remediation?: RemediationPayload;
  // Independent code review finding: an incorrect answer now automatically
  // replaces the instance with a fresh, equivalent problem targeting the
  // same skill/sequence position (see instance-store.ts's own
  // replaceWithFreshInstance) rather than letting the student retry the
  // same instance indefinitely. Present only on an incorrect, non-preview
  // submission; absent (not merely undefined-but-expected) for a preview
  // instance, since those are stateless and never persist a replacement.
  // The caller (the widget) swaps its local instance state to this one
  // and clears the answer field — the "automatic" half of the behavior,
  // since nothing else re-fetches the active instance on a wrong answer.
  replacementInstance?: ClientExerciseInstance;
}> {
  const previewSpec = decodePreviewInstanceId(instanceId);
  if (previewSpec) {
    await requireReviewer();
    const { family, params } = resolvePreviewInstance(previewSpec);
    const answerKey = family.buildAnswerKey(params);
    const outcome = gradeSingleAnswerKey(answerKey, studentValue);
    if (!outcome.correct) {
      // Preview is stateless (no exercise_instances row, so no DB-tracked
      // wrongAttempts) — the client passes its own running count instead,
      // so a reviewer still sees the SAME free, deterministic
      // misconception label and illustration a real student would
      // (student-facing integration audit: this must be demonstrable
      // through the normal lesson pages' preview, not just Exercise
      // Studio's bare "does it grade correctly" check). The paid
      // AI-explanation step stays disabled for preview regardless
      // (ai-remediation.ts's own check, unchanged) — never spend a real
      // API call on a reviewer's test click.
      const specific = family.buildMisconceptionFeedbackDa?.(params, studentValue);
      const wrongAttempts = priorWrongAttempts + 1;
      let remediation: RemediationPayload | undefined;
      if (wrongAttempts >= 2) {
        const assessment = classifyMisconception(specific, outcome.reason);
        remediation = {
          misconceptionLabel: assessment.label,
          misconceptionConfidence: assessment.confidence,
          illustrationKey: illustrationKeyForFamily(family.familyId),
          attemptNumber: wrongAttempts,
          prerequisiteOffer: null, // suppressed in preview — a detour would need its own real exercise_instances row on a different lesson, out of scope for a stateless reviewer preview
        };
      }
      return { correct: false, reason: specific ?? outcome.reason, isComplete: false, remediation };
    }
    return { correct: true, isComplete: true, explanationDa: family.buildExplanationDa(params) };
  }

  const user = await requireUser();
  const answerKey = await getInstanceAnswerKey(instanceId, user.id);
  const outcome = gradeSingleAnswerKey(answerKey, studentValue);
  const mode = await getInstanceMode(instanceId, user.id);

  if (hintUsed) await updateInstanceState(instanceId, user.id, { hintUsed: true });

  if (!outcome.correct) {
    const priorState = await getInstanceStudentState(instanceId, user.id);
    const wrongAttempts = getWrongAttempts(priorState) + 1;
    await updateInstanceState(instanceId, user.id, { studentState: { ...priorState, wrongAttempts } });

    // Independent assessment must never auto-reveal a misconception label,
    // illustration or prerequisite detour (brief §2) — those are solution-
    // adjacent aids. Once the student has explicitly asked for a hint on
    // this instance, independence for this attempt is already given up,
    // so the normal remediation ladder resumes.
    const withholdRemediation = mode === "demonstrate" && !hintUsed;
    const { familyId, params } = await getInstanceFamilyIdAndParams(instanceId, user.id);
    const specific = withholdRemediation
      ? undefined
      : hasFamily(familyId)
        ? getFamily(familyId).buildMisconceptionFeedbackDa?.(params, studentValue)
        : undefined;

    let remediation: RemediationPayload | undefined;
    if (wrongAttempts >= 2 && !withholdRemediation) {
      const assessment = classifyMisconception(specific, outcome.reason);
      remediation = {
        misconceptionLabel: assessment.label,
        misconceptionConfidence: assessment.confidence,
        illustrationKey: illustrationKeyForFamily(familyId),
        attemptNumber: wrongAttempts,
        prerequisiteOffer: await buildPrerequisiteOffer(familyId, assessment.confidence),
      };
      await logMisconceptionOccurrence(user.id, instanceId, remediation);
    }

    if (mode === "demonstrate" && !hintUsed) {
      const lessonId = await getInstanceLessonId(instanceId, user.id);
      const skillId = await getSkillIdForLesson(lessonId);
      await recordInstanceEvidence(user.id, skillId, instanceId, mode, false, false);
    }

    const replacementInstance = autoReplaceOnWrongAnswer ? ((await replaceWithFreshInstance(instanceId, user.id, wrongAttempts)) ?? undefined) : undefined;

    return { correct: false, reason: specific ?? outcome.reason, isComplete: false, remediation, replacementInstance };
  }

  const priorState = await getInstanceStudentState(instanceId, user.id);
  const neededRemediation = getWrongAttempts(priorState) >= 2;
  const finalHintUsed = hintUsed || (await getInstanceHintUsed(instanceId, user.id));
  const { explanationDa, lessonId, alreadyComplete } = await completeInstance(instanceId, user.id, 1, 1);
  const skillId = await getSkillIdForLesson(lessonId);
  if (!alreadyComplete) {
    // In demonstrate mode, `neededRemediation` never actually resulted in
    // anything being shown (it's withheld above) — so it's not evidence of
    // assistance there the way it is in practise mode. Several honest,
    // unassisted wrong attempts followed by a correct one is still a
    // genuinely independent completion; only an explicit hint request
    // breaks that.
    const wasAssisted = finalHintUsed || (mode !== "demonstrate" && neededRemediation);
    await recordInstanceEvidence(user.id, skillId, instanceId, mode, wasAssisted, true);
  }

  return { correct: true, isComplete: true, explanationDa };
}

